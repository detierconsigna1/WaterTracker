-- =============================================================================
-- WaterTrack · 0003_functions.sql
--
-- Server-side logic: thresholds, automatic status, pulse clustering, ticket
-- state machine, outage ETA, inspection scoring, SMS parsing, audit trail and
-- the aggregate views the dashboards read from.
--
-- Everything here is deterministic and lives in the database so that a
-- tampered client clock or a replayed offline write cannot invent incidents,
-- skip ticket states, or mark unsafe water as safe.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- Settings helpers (thresholds are configurable by the admin, cached in jsonb)
-- ---------------------------------------------------------------------------
create or replace function public.fn_setting(p_key text)
returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.value from public.settings s
  where s.key = p_key and s.deleted_at is null;
$$;

create or replace function public.fn_setting_num(p_key text, p_default numeric)
returns numeric
language sql stable security definer set search_path = public, pg_temp
as $$
  select coalesce(
    (select (s.value #>> '{}')::numeric from public.settings s
      where s.key = p_key and s.deleted_at is null),
    p_default
  );
$$;

create or replace function public.fn_ph_today()
returns date
language sql stable
as $$ select (now() at time zone 'Asia/Manila')::date; $$;

-- ---------------------------------------------------------------------------
-- Water quality evaluation
--   Safe     → every measured parameter inside the configured thresholds
--   Caution  → one soft breach (turbidity, chlorine residual) or partial data
--   Unsafe   → H2S fail, bacteria positive, pH out of range, heavy turbidity
--   Unknown  → nothing measured
-- ---------------------------------------------------------------------------
create or replace function public.fn_evaluate_test(
  p_ph          numeric,
  p_turbidity   numeric,
  p_chlorine    numeric,
  p_h2s         public.lab_result,
  p_bacteria    public.bacteria_result
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ph_min   numeric := public.fn_setting_num('thresholds.ph_min', 6.5);
  v_ph_max   numeric := public.fn_setting_num('thresholds.ph_max', 8.5);
  v_turb_max numeric := public.fn_setting_num('thresholds.turbidity_max_ntu', 5);
  v_cl_min   numeric := public.fn_setting_num('thresholds.chlorine_min_mg_l', 0.2);
  v_cl_max   numeric := public.fn_setting_num('thresholds.chlorine_max_mg_l', 1.5);
  v_failed   text[] := '{}';
  v_status   public.source_status := 'safe';
begin
  if p_h2s = 'fail' then
    v_failed := array_append(v_failed, 'h2s');
    v_status := 'unsafe';
  end if;

  if p_bacteria = 'positive' then
    v_failed := array_append(v_failed, 'bacteria');
    v_status := 'unsafe';
  end if;

  if p_ph is not null and (p_ph < v_ph_min or p_ph > v_ph_max) then
    v_failed := array_append(v_failed, 'ph');
    v_status := 'unsafe';
  end if;

  if p_turbidity is not null then
    if p_turbidity > (v_turb_max * 2) then
      v_failed := array_append(v_failed, 'turbidity');
      v_status := 'unsafe';
    elsif p_turbidity > v_turb_max then
      v_failed := array_append(v_failed, 'turbidity');
      if v_status = 'safe' then v_status := 'caution'; end if;
    end if;
  end if;

  if p_chlorine is not null and (p_chlorine < v_cl_min or p_chlorine > v_cl_max) then
    v_failed := array_append(v_failed, 'chlorine');
    if v_status = 'safe' then v_status := 'caution'; end if;
  end if;

  if p_ph is null and p_turbidity is null and p_chlorine is null
     and p_h2s is null and p_bacteria is null then
    v_status := 'unknown';
  elsif p_ph is null and p_h2s is null and p_bacteria is null then
    -- temperature/turbidity only: never call that "safe"
    if v_status = 'safe' then v_status := 'caution'; end if;
  end if;

  return jsonb_build_object(
    'status', v_status::text,
    'failed', to_jsonb(v_failed),
    'thresholds', jsonb_build_object(
      'ph_min', v_ph_min, 'ph_max', v_ph_max,
      'turbidity_max_ntu', v_turb_max,
      'chlorine_min_mg_l', v_cl_min, 'chlorine_max_mg_l', v_cl_max
    )
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Water test triggers → compute status, cache it on the source, notify purok
-- ---------------------------------------------------------------------------
create or replace function public.fn_test_before_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v JSONB;
  v_source_purok uuid;
begin
  v := public.fn_evaluate_test(new.ph, new.turbidity_ntu, new.chlorine_mg_l,
                               new.h2s_result, new.bacteria_result);

  new.status := (v->>'status')::public.source_status;
  new.failed_criteria := coalesce(
    array(select jsonb_array_elements_text(v->'failed')), '{}'::text[]
  );

  if new.purok_id is null then
    select purok_id into v_source_purok from public.water_sources where id = new.source_id;
    new.purok_id := v_source_purok;
  end if;
  if new.tested_at is null then new.tested_at := now(); end if;
  return new;
end;
$$;

create or replace function public.fn_test_after_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_source public.water_sources%rowtype;
  v_title text;
  v_body text;
begin
  select * into v_source from public.water_sources where id = new.source_id;
  if not found then return new; end if;

  update public.water_sources
     set status = new.status,
         last_test_date = (new.tested_at at time zone 'Asia/Manila')::date,
         status_note = case
           when coalesce(array_length(new.failed_criteria, 1), 0) > 0
             then 'Failed: ' || array_to_string(new.failed_criteria, ', ')
           else null end
   where id = new.source_id;

  -- Only escalate to the community when the result is actually dangerous.
  if new.status = 'unsafe' then
    v_title := 'Unsafe water: ' || v_source.name;
    v_body  := 'Latest test on ' || to_char(new.tested_at at time zone 'Asia/Manila', 'Mon DD, HH24:MI')
               || ' failed: ' || array_to_string(new.failed_criteria, ', ')
               || '. Please use boiled or bottled water until further notice.';

    insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
    select u.id, 'test_result', v_title, v_body, 'source', v_source.id, '/sources/' || v_source.id
    from public.users u
    where u.deleted_at is null and u.status = 'active'
      and u.purok_id = v_source.purok_id
      and u.role_id = 'resident';
  end if;

  return new;
end;
$$;

create trigger trg_test_before_write
  before insert or update on public.water_tests
  for each row execute function public.fn_test_before_write();

create trigger trg_test_after_write
  after insert on public.water_tests
  for each row execute function public.fn_test_after_write();

-- ---------------------------------------------------------------------------
-- Community Water Pulse → "Probable Incident"
--   3+ distinct households, same purok, same problem, inside the configured
--   window (default 6 h) creates one auto incident per purok/category/bucket.
-- ---------------------------------------------------------------------------
create or replace function public.fn_rating_cluster()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_window_hours int := greatest(1, public.fn_setting_num('pulse.cluster_window_hours', 6)::int);
  v_threshold    int := greatest(2, public.fn_setting_num('pulse.cluster_threshold', 3)::int);
  v_count        int;
  v_category     public.incident_category;
  v_urgency      public.urgency_level;
  v_purok_name   text;
  v_key          text;
  v_incident_id  uuid;
  v_desc         text;
begin
  if new.level = 'clear' then
    return new;
  end if;

  v_category := case new.level
    when 'cloudy'         then 'dirty_water'::public.incident_category
    when 'bad_taste_smell' then 'contaminated_source'::public.incident_category
    else 'no_water'::public.incident_category
  end;

  select count(distinct r.household_id) into v_count
  from public.water_ratings r
  where r.purok_id = new.purok_id
    and r.level = new.level
    and r.deleted_at is null
    and r.created_at >= now() - make_interval(hours => v_window_hours);

  if v_count < v_threshold then
    return new;
  end if;

  select name into v_purok_name from public.puroks where id = new.purok_id;

  v_key := new.purok_id::text || ':' || v_category::text || ':'
           || floor(extract(epoch from now()) / (v_window_hours * 3600))::bigint::text;

  v_urgency := case when new.level = 'no_supply' then 'high' else 'medium' end;
  v_desc := 'Probable incident auto-detected: ' || v_count || ' households in '
            || coalesce(v_purok_name, 'this purok') || ' reported '
            || replace(new.level::text, '_', ' ') || ' water within '
            || v_window_hours || ' hours.';

  insert into public.incidents
    (reporter_id, household_id, purok_id, category, description, urgency, status,
     origin, is_probable, auto_key, gps_lat, gps_lng)
  values
    (null, null, new.purok_id, v_category, v_desc, v_urgency, 'submitted',
     'auto_pulse', true, v_key, null, null)
  on conflict (auto_key) where auto_key is not null do nothing
  returning id into v_incident_id;

  if v_incident_id is null then
    return new;   -- already flagged in this window
  end if;

  insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
  select u.id, 'incident_update', 'Probable incident in ' || coalesce(v_purok_name, 'your purok'),
         v_desc, 'incident', v_incident_id, '/admin/incidents/' || v_incident_id
  from public.users u
  where u.deleted_at is null and u.status = 'active'
    and (u.role_id = 'admin' or (u.role_id = 'bhw' and u.purok_id = new.purok_id));

  insert into public.audit_logs (actor_role, action, entity_type, entity_id, after)
  values ('system', 'incident.auto_create', 'incidents', v_incident_id,
          jsonb_build_object('purok_id', new.purok_id, 'category', v_category,
                             'level', new.level, 'households', v_count));

  return new;
end;
$$;

create trigger trg_rating_cluster
  after insert on public.water_ratings
  for each row execute function public.fn_rating_cluster();

-- ---------------------------------------------------------------------------
-- Incident ticket: numbering, SLA, state machine, milestones, timeline
-- ---------------------------------------------------------------------------
create or replace function public.fn_incident_transition_allowed(
  p_from public.incident_status,
  p_to   public.incident_status
)
returns boolean
language sql immutable
as $$
  select p_from = p_to
      or (p_from::text, p_to::text) in (
           ('submitted','verified'), ('submitted','assigned'),
           ('submitted','in_progress'), ('submitted','closed'),
           ('verified','assigned'), ('verified','in_progress'),
           ('verified','resolved'), ('verified','closed'),
           ('assigned','in_progress'), ('assigned','resolved'), ('assigned','closed'),
           ('in_progress','resolved'), ('in_progress','closed'),
           ('resolved','closed'), ('resolved','reopened'),
           ('closed','reopened'),
           ('reopened','assigned'), ('reopened','in_progress'),
           ('reopened','resolved'), ('reopened','closed')
         );
$$;

create or replace function public.fn_incident_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.ticket_no is null or btrim(new.ticket_no) = '' then
    new.ticket_no := 'WT-' || to_char(now(), 'YYYY') || '-'
                     || lpad(nextval('public.incident_ticket_seq')::text, 6, '0');
  end if;
  if new.sla_hours is null then
    new.sla_hours := case new.urgency
      when 'critical' then 6 when 'high' then 24 when 'medium' then 48 else 72 end;
  end if;
  return new;
end;
$$;

create trigger trg_incident_before_insert
  before insert on public.incidents
  for each row execute function public.fn_incident_before_insert();

create or replace function public.fn_incident_before_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status
     and not public.fn_incident_transition_allowed(old.status, new.status) then
    raise exception 'INVALID_TRANSITION' using
      hint = format('Cannot move ticket from %s to %s.', old.status, new.status),
      detail = format('Ticket %s: %s -> %s', old.ticket_no, old.status, new.status);
  end if;

  if new.status = 'verified'  and old.status <> 'verified'  then new.verified_at := now(); end if;
  if new.status = 'assigned'  and old.status <> 'assigned'  then new.assigned_at := coalesce(new.assigned_at, now()); end if;
  if new.status = 'resolved'  and old.status <> 'resolved'  then new.resolved_at := now(); end if;
  if new.status = 'closed'    and old.status <> 'closed'    then new.closed_at   := now(); end if;
  if new.status = 'reopened'  and old.status <> 'reopened'  then
    new.resolved_at  := null;
    new.closed_at    := null;
    new.reopen_count := coalesce(old.reopen_count, 0) + 1;
  end if;

  if new.assigned_to is not null and new.assigned_to is distinct from old.assigned_to then
    new.assigned_at := now();
  end if;

  return new;
end;
$$;

create trigger trg_incident_before_update
  before update on public.incidents
  for each row execute function public.fn_incident_before_update();

create or replace function public.fn_incident_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_purok text;
begin
  insert into public.incident_updates
    (incident_id, actor_id, actor_role, to_status, action, remark, is_public)
  values
    (new.id, new.reporter_id, null, new.status, 'created',
     case when new.is_probable then 'Probable incident created automatically from community water ratings.'
          else 'Report submitted.' end, true);

  if new.origin in ('resident', 'sms') then
    select name into v_purok from public.puroks where id = new.purok_id;
    insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
    select u.id, 'incident_update', 'New report: ' || new.ticket_no,
           left(new.description, 140), 'incident', new.id, '/admin/incidents/' || new.id
    from public.users u
    where u.deleted_at is null and u.status = 'active'
      and (u.role_id = 'admin' or (u.role_id = 'bhw' and u.purok_id = new.purok_id));
  end if;

  return new;
end;
$$;

create trigger trg_incident_after_insert
  after insert on public.incidents
  for each row execute function public.fn_incident_after_insert();

create or replace function public.fn_incident_after_status()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor uuid := auth.uid();
  v_role  text;
  v_note  text;
begin
  select role_id into v_role from public.users where id = v_actor;

  -- A caller may pin the human-readable remark for this transition.
  v_note := nullif(current_setting('watertrack.change_note', true), '');
  perform set_config('watertrack.change_note', '', true);

  insert into public.incident_updates
    (incident_id, actor_id, actor_role, from_status, to_status, action, remark, photo_path)
  values
    (new.id, v_actor, v_role, old.status, new.status,
     case new.status
       when 'reopened' then 'reopen'
       when 'resolved' then 'resolved'
       when 'assigned' then 'assign'
       else 'status' end,
     v_note, new.resolution_photo_path);

  if new.reporter_id is not null then
    insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
    values (new.reporter_id, 'incident_update',
      'Report ' || new.ticket_no || ': ' || replace(new.status::text, '_', ' '),
      coalesce(v_note, 'Status updated by the barangay.'),
      'incident', new.id, '/reports/' || new.id);
  end if;

  return new;
end;
$$;

create trigger trg_incident_after_status
  after update of status on public.incidents
  for each row
  when (old.status is distinct from new.status)
  execute function public.fn_incident_after_status();

-- ---------------------------------------------------------------------------
-- Outages: fan-out notification + ETA recalculation from confirmations
--   ≥3 confirmations and ≥60 % "water is back" → restored
--   ≥3 "still no water"                         → ETA pushed +2 h
-- ---------------------------------------------------------------------------
create or replace function public.fn_outage_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
  select u.id, 'outage', coalesce(new.title, 'Water interruption'),
         coalesce(new.reason, 'Water service interruption in your area.'),
         'outage', new.id, '/outages'
  from public.users u
  where u.deleted_at is null and u.status = 'active'
    and (cardinality(new.affected_purok_ids) = 0
         or u.purok_id = any(new.affected_purok_ids));
  return new;
end;
$$;

create trigger trg_outage_after_insert
  after insert on public.outages
  for each row execute function public.fn_outage_after_insert();

create or replace function public.fn_recalc_outage(p_outage_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_back  int;
  v_none  int;
  v_total int;
  v_row   public.outages%rowtype;
begin
  select * into v_row from public.outages where id = p_outage_id for update;
  if not found then return; end if;

  select count(*) filter (where choice = 'water_back'),
         count(*) filter (where choice = 'still_no_water')
    into v_back, v_none
  from public.outage_confirmations
  where outage_id = p_outage_id and deleted_at is null;

  v_total := v_back + v_none;
  if v_total = 0 then return; end if;

  if v_back >= 3 and v_back::numeric / v_total >= 0.6 then
    if v_row.status <> 'restored' then
      update public.outages
         set status = 'restored',
             restored_at = coalesce(restored_at, now())
       where id = p_outage_id;
    end if;
  elsif v_none >= (3 + (v_row.eta_revisions * 2)) and v_row.status in ('upcoming', 'ongoing') then
    update public.outages
       set eta_at = greatest(coalesce(eta_at, now()), now()) + interval '2 hours',
           eta_revisions = eta_revisions + 1
     where id = p_outage_id and eta_revisions < 8;
  elsif v_row.status = 'upcoming' and v_row.starts_at <= now() then
    update public.outages set status = 'ongoing' where id = p_outage_id;
  end if;
end;
$$;

create or replace function public.fn_outage_confirmation_after()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.fn_recalc_outage(coalesce(new.outage_id, old.outage_id));
  return null;
end;
$$;

create trigger trg_outage_confirmation_after
  after insert or update on public.outage_confirmations
  for each row execute function public.fn_outage_confirmation_after();

-- ---------------------------------------------------------------------------
-- Refilling station inspection → weighted checklist score + badge
-- ---------------------------------------------------------------------------
create or replace function public.fn_inspection_before_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item     jsonb;
  v_total    numeric := 0;
  v_earned   numeric := 0;
  v_ok_min   numeric := public.fn_setting_num('stations.compliant_min', 90);
  v_imp_min  numeric := public.fn_setting_num('stations.improvement_min', 75);
begin
  if new.score is null then
    for v_item in select * from jsonb_array_elements(new.checklist) loop
      v_total  := v_total + coalesce((v_item->>'weight')::numeric, 1);
      if coalesce((v_item->>'passed')::boolean, false) then
        v_earned := v_earned + coalesce((v_item->>'weight')::numeric, 1);
      end if;
    end loop;
    new.score := case when v_total > 0 then round(100 * v_earned / v_total)::int else 0 end;
  end if;

  new.badge := (case
    when new.score >= v_ok_min  then 'compliant'
    when new.score >= v_imp_min then 'for_improvement'
    else 'non_compliant' end)::public.compliance_badge;

  return new;
end;
$$;

create or replace function public.fn_inspection_after_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.refilling_stations
     set checklist_score = new.score,
         badge = new.badge,
         last_inspection_at = new.inspected_at
   where id = new.station_id;
  return new;
end;
$$;

create trigger trg_inspection_before_write
  before insert or update on public.station_inspections
  for each row execute function public.fn_inspection_before_write();

create trigger trg_inspection_after_write
  after insert on public.station_inspections
  for each row execute function public.fn_inspection_after_write();

-- ---------------------------------------------------------------------------
-- Sanitation: derive septic status + next desludging due date
-- ---------------------------------------------------------------------------
create or replace function public.fn_sanitation_before_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_years int;
  v_base  date;
begin
  select coalesce(h.desludge_interval_years, 4) into v_years
  from public.households h where h.id = new.household_id;
  v_years := coalesce(v_years, 4);

  if new.next_desludge_due is null then
    v_base := coalesce(new.last_desludge_on,
                       (select h.last_desludge_on from public.households h where h.id = new.household_id),
                       new.survey_date);
    new.next_desludge_due := (v_base + make_interval(years => v_years))::date;
  end if;

  new.septic_status := case
    when new.toilet_type = 'none' then 'none'::public.septic_status
    when new.next_desludge_due <= current_date then 'overdue'::public.septic_status
    when new.next_desludge_due <= (current_date + interval '180 days') then 'due_soon'::public.septic_status
    else 'ok'::public.septic_status end;

  return new;
end;
$$;

create or replace function public.fn_sanitation_after_write()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.households
     set toilet_type = new.toilet_type,
         last_desludge_on = coalesce(new.last_desludge_on, last_desludge_on)
   where id = new.household_id;
  return new;
end;
$$;

create trigger trg_sanitation_before_write
  before insert or update on public.sanitation_records
  for each row execute function public.fn_sanitation_before_write();

create trigger trg_sanitation_after_write
  after insert on public.sanitation_records
  for each row execute function public.fn_sanitation_after_write();

-- ---------------------------------------------------------------------------
-- Audit trail (append-only). PII columns are stripped from the diff.
-- ---------------------------------------------------------------------------
create or replace function public.fn_audit_change()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor  uuid := auth.uid();
  v_role   text;
  v_before jsonb;
  v_after  jsonb;
  v_entity uuid;
begin
  select role_id into v_role from public.users where id = v_actor;

  if tg_op = 'INSERT' then
    v_after := to_jsonb(new);
  elsif tg_op = 'DELETE' then
    v_before := to_jsonb(old);
  else
    v_before := to_jsonb(old);
    v_after  := to_jsonb(new);
  end if;

  if tg_table_name = 'users' then
    v_before := v_before - 'mobile_number' - 'push_subscription';
    v_after  := v_after  - 'mobile_number' - 'push_subscription';
  end if;

  begin
    v_entity := coalesce((v_after->>'id')::uuid, (v_before->>'id')::uuid);
  exception when others then
    v_entity := null;  -- settings use a text key
  end;

  insert into public.audit_logs
    (actor_id, actor_role, action, entity_type, entity_id, before, after)
  values
    (v_actor, coalesce(v_role, 'system'),
     tg_table_name || '.' || lower(tg_op), tg_table_name, v_entity,
     v_before, v_after);

  return null;
end;
$$;

do $$
declare
  t text;
  tables text[] := array[
    'users','incidents','water_sources','water_tests','advisories',
    'settings','households','refilling_stations','sanitation_records'
  ];
begin
  foreach t in array tables loop
    execute format(
      'create trigger trg_audit_%1$s after insert or update or delete on public.%1$I
         for each row execute function public.fn_audit_change()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- New auth user → application profile (role resident, pending until verified)
-- ---------------------------------------------------------------------------
create or replace function public.fn_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_meta  jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_phone text := nullif(regexp_replace(coalesce(new.phone, v_meta->>'mobile_number', ''), '\s', '', 'g'), '');
  v_verified boolean := (new.phone_confirmed_at is not null or new.email_confirmed_at is not null);
begin
  insert into public.users (id, role_id, full_name, mobile_number, status, language, privacy_consent_at)
  values (
    new.id,
    'resident',
    coalesce(nullif(btrim(v_meta->>'full_name'), ''), 'Bagong Resident'),
    case when v_phone ~ '^(09|\+639)[0-9]{9}$' then v_phone else null end,
    case when v_verified then 'active' else 'pending' end::public.user_status,
    coalesce((v_meta->>'language')::public.app_language, 'en'),
    case when (v_meta->>'privacy_consent')::boolean is true then now() else null end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger trg_auth_user_created
  after insert on auth.users
  for each row execute function public.fn_handle_new_user();

-- ===========================================================================
-- RPCs (the only write paths that bypass RLS, each guarded internally)
-- ===========================================================================

-- One-tap daily rating. Returns {ok:false,error:'RATED_TODAY'} instead of
-- throwing so the client can show a friendly "you already rated today".
create or replace function public.fn_submit_rating(
  p_level      public.rating_level,
  p_note       text    default null,
  p_photo      text    default null,
  p_lat        numeric default null,
  p_lng        numeric default null,
  p_client_id  text    default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user public.users%rowtype;
  v_id   uuid;
begin
  select * into v_user from public.users
  where id = auth.uid() and deleted_at is null and status = 'active';

  if not found then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if v_user.household_id is null or v_user.purok_id is null then
    raise exception 'PROFILE_INCOMPLETE' using
      hint = 'Attach the resident to a household and purok first.';
  end if;

  insert into public.water_ratings
    (household_id, user_id, purok_id, level, note, photo_path, gps_lat, gps_lng, created_via, client_id)
  values
    (v_user.household_id, v_user.id, v_user.purok_id, p_level, p_note, p_photo, p_lat, p_lng, 'app', p_client_id)
  on conflict (household_id, rating_date) where deleted_at is null do nothing
  returning id into v_id;

  if v_id is null then
    return jsonb_build_object('ok', false, 'error', 'RATED_TODAY');
  end if;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

-- Resident answers the "Is it fixed?" prompt. Reopens or closes the ticket.
create or replace function public.fn_confirm_resolution(
  p_incident_id uuid,
  p_still_broken boolean,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_inc public.incidents%rowtype;
  v_new public.incident_status;
begin
  select * into v_inc from public.incidents
  where id = p_incident_id and deleted_at is null;

  if not found then raise exception 'NOT_FOUND'; end if;
  if v_inc.reporter_id is distinct from auth.uid() then raise exception 'NOT_ALLOWED'; end if;
  if v_inc.status <> 'resolved' then
    raise exception 'INVALID_STATE' using hint = 'Only resolved tickets can be confirmed.';
  end if;

  if p_still_broken then
    perform set_config('watertrack.change_note',
      coalesce(p_note, 'Resident reported the problem is still not fixed.'), true);
    update public.incidents set status = 'reopened' where id = p_incident_id;
    v_new := 'reopened';
  else
    perform set_config('watertrack.change_note',
      coalesce(p_note, 'Resident confirmed the problem is fixed. Thank you!'), true);
    update public.incidents set status = 'closed' where id = p_incident_id;
    v_new := 'closed';
  end if;

  return jsonb_build_object('ok', true, 'status', v_new);
end;
$$;

-- Staff transition. BHW may only act on tickets assigned to them; admin on any.
create or replace function public.fn_transition_incident(
  p_incident_id uuid,
  p_to          public.incident_status,
  p_remark      text default null,
  p_photo       text default null,
  p_assignee    uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_inc public.incidents%rowtype;
begin
  if not public.fn_is_staff() then raise exception 'NOT_ALLOWED'; end if;

  select * into v_inc from public.incidents
  where id = p_incident_id and deleted_at is null;
  if not found then raise exception 'NOT_FOUND'; end if;

  if public.fn_is_bhw() and not public.fn_is_admin()
     and v_inc.assigned_to is distinct from auth.uid() then
    raise exception 'NOT_ASSIGNED' using
      hint = 'A BHW can only update tickets assigned to them.';
  end if;

  perform set_config('watertrack.change_note', coalesce(p_remark, ''), true);

  update public.incidents
     set status = p_to,
         assigned_to = coalesce(p_assignee, assigned_to),
         resolution_note = case when p_to = 'resolved'
                                then coalesce(p_remark, resolution_note)
                                else resolution_note end,
         resolution_photo_path = case when p_to = 'resolved'
                                      then coalesce(p_photo, resolution_photo_path)
                                      else resolution_photo_path end
   where id = p_incident_id;

  return jsonb_build_object('ok', true, 'status', p_to);
end;
$$;

-- Outage confirmation, one per household member per outage.
create or replace function public.fn_confirm_outage(
  p_outage_id uuid,
  p_choice    public.outage_choice,
  p_note      text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user public.users%rowtype;
  v_row  public.outages%rowtype;
begin
  select * into v_user from public.users where id = auth.uid() and deleted_at is null;
  if not found then raise exception 'NOT_AUTHENTICATED'; end if;

  insert into public.outage_confirmations (outage_id, user_id, household_id, purok_id, choice, note)
  values (p_outage_id, v_user.id, v_user.household_id, v_user.purok_id, p_choice, p_note)
  on conflict (outage_id, user_id) where deleted_at is null
  do update set choice = excluded.choice, note = excluded.note, created_at = now();

  select * into v_row from public.outages where id = p_outage_id;
  return jsonb_build_object(
    'ok', true,
    'status', v_row.status,
    'eta_at', v_row.eta_at,
    'restored_at', v_row.restored_at
  );
end;
$$;

-- Admin advisory + notification fan-out.
create or replace function public.fn_publish_advisory(
  p_title       text,
  p_body        text,
  p_type        public.advisory_type default 'general',
  p_severity    public.advisory_severity default 'info',
  p_purok_ids   uuid[] default '{}',
  p_is_emergency boolean default false,
  p_expires_at  timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if not public.fn_is_admin() then raise exception 'NOT_ALLOWED'; end if;

  insert into public.advisories
    (title, body, type, severity, purok_ids, is_emergency, expires_at, created_by)
  values
    (p_title, p_body, p_type, p_severity, coalesce(p_purok_ids, '{}'), p_is_emergency, p_expires_at, auth.uid())
  returning id into v_id;

  insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
  select u.id, 'advisory', p_title, left(p_body, 180), 'advisory', v_id, '/notifications'
  from public.users u
  where u.deleted_at is null and u.status = 'active'
    and (cardinality(coalesce(p_purok_ids, '{}')) = 0 or u.purok_id = any(p_purok_ids));

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- SMS fallback parser
--   "WATER CLOUDY PUROK 3"            → daily rating
--   "REPORT LEAK PUROK3 may leak sa…"  → incident
-- Called by the SMS webhook (service_role) only.
-- ---------------------------------------------------------------------------
create or replace function public.fn_ingest_sms(p_from text, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_body    text := upper(btrim(coalesce(p_body, '')));
  v_tokens  text[] := regexp_split_to_array(upper(btrim(coalesce(p_body, ''))), '\s+');
  v_cmd     text := split_part(upper(btrim(coalesce(p_body, ''))), ' ', 1);
  v_phone   text := regexp_replace(coalesce(p_from, ''), '[^0-9+]', '', 'g');
  v_num     text;
  v_purok_id uuid;
  v_user_id uuid;
  v_user_household uuid;
  v_user_purok uuid;
  v_user_name text;
  v_level   public.rating_level;
  v_cat     public.incident_category;
  v_id      uuid;
  i         int;
begin
  if v_phone like '+63%' then
    v_phone := '0' || substring(v_phone from 4);
  end if;

  for i in 1 .. coalesce(array_length(v_tokens, 1), 0) loop
    if v_tokens[i] in ('PUROK', 'PUROKNO', 'PUROK#') then
      v_num := v_tokens[i + 1];
    elsif v_tokens[i] ~ '^(PUROK|P)[0-9]+$' then
      v_num := substring(v_tokens[i] from '[0-9]+');
    end if;
    exit when v_num is not null;
  end loop;

  if v_num is not null then
    select p.id into v_purok_id
    from public.puroks p
    where p.deleted_at is null
      and (p.code = 'P' || v_num or p.name ilike 'Purok ' || v_num || '%')
    limit 1;
  end if;

  select u.id, u.household_id, u.purok_id, u.full_name
    into v_user_id, v_user_household, v_user_purok, v_user_name
  from public.users u
  where u.deleted_at is null and u.mobile_number = v_phone;

  if v_cmd = 'WATER' then
    if v_user_id is null then
      return jsonb_build_object('ok', false, 'error', 'UNKNOWN_SENDER',
        'message', 'Number not registered. Please register in the WaterTrack app.');
    end if;
    -- The registered household's purok always wins over the texted one, so a
    -- resident cannot move their rating into another purok.
    if v_user_purok is not null then v_purok_id := v_user_purok; end if;
    if v_purok_id is null then
      return jsonb_build_object('ok', false, 'error', 'PUROK_REQUIRED');
    end if;

    v_level := case
      when v_body like '%NO SUPPLY%' or v_body like '%NOSUPPLY%'
        or v_body like '%NOWATER%' or v_body like '%WALATUBIG%' then 'no_supply'::public.rating_level
      when v_body like '%CLOUDY%' or v_body like '%LUBOG%' then 'cloudy'::public.rating_level
      when v_body like '%SMELLY%' or v_body like '%BADTASTE%' or v_body like '%BAD TASTE%'
        or v_body like '%BAHO%' then 'bad_taste_smell'::public.rating_level
      when v_body like '%CLEAR%' or v_body like '%KLARO%' then 'clear'::public.rating_level
      else null end;

    if v_level is null then
      return jsonb_build_object('ok', false, 'error', 'UNKNOWN_LEVEL',
        'message', 'Reply WATER CLEAR|CLOUDY|SMELLY|NOSUPPLY PUROK#');
    end if;
    if v_user_household is null then
      return jsonb_build_object('ok', false, 'error', 'PROFILE_INCOMPLETE');
    end if;

    insert into public.water_ratings
      (household_id, user_id, purok_id, level, created_via, sms_raw)
    values
      (v_user_household, v_user_id, v_purok_id, v_level, 'sms', v_body)
    on conflict (household_id, rating_date) where deleted_at is null do nothing
    returning id into v_id;

    if v_id is null then
      return jsonb_build_object('ok', false, 'error', 'RATED_TODAY');
    end if;
    return jsonb_build_object('ok', true, 'kind', 'rating', 'id', v_id);

  elsif v_cmd = 'REPORT' then
    v_cat := case
      when v_body like '%LEAK%' then 'leak'::public.incident_category
      when v_body like '%NOWATER%' or v_body like '%NO WATER%' then 'no_water'::public.incident_category
      when v_body like '%DIRTY%' or v_body like '%MADUMI%' then 'dirty_water'::public.incident_category
      when v_body like '%PIPE%' then 'broken_pipe'::public.incident_category
      when v_body like '%CONTAMINAT%' then 'contaminated_source'::public.incident_category
      when v_body like '%DRAIN%' or v_body like '%IMBURNAL%' then 'clogged_drainage'::public.incident_category
      when v_body like '%OD %' or v_body like '%DEFECAT%' then 'open_defecation'::public.incident_category
      when v_body like '%SEPTIC%' then 'overflowing_septic'::public.incident_category
      else 'other'::public.incident_category end;

    if v_purok_id is null and v_user_purok is null then
      return jsonb_build_object('ok', false, 'error', 'PUROK_REQUIRED');
    end if;

    insert into public.incidents
      (reporter_id, household_id, purok_id, category, description, urgency, origin, status)
    values
      (v_user_id, v_user_household,
       coalesce(v_purok_id, v_user_purok), v_cat,
       'SMS report from ' || coalesce(v_user_name, v_phone) || ': ' || v_body,
       'medium', 'sms', 'submitted')
    returning id into v_id;

    return jsonb_build_object('ok', true, 'kind', 'incident', 'id', v_id);
  end if;

  return jsonb_build_object('ok', false, 'error', 'UNKNOWN_COMMAND',
    'message', 'Send WATER <CLEAR|CLOUDY|SMELLY|NOSUPPLY> <PUROK#> or REPORT <CATEGORY> <PUROK#>');
end;
$$;

-- ===========================================================================
-- AGGREGATE VIEWS
-- These views intentionally run with owner rights (RLS bypassed) so the whole
-- barangay can see community aggregates. They expose counts only — never a
-- household id, a name, a phone number or a GPS point. Sensitive views add an
-- internal role filter so an anonymous caller sees zero rows.
-- ===========================================================================

create or replace view public.v_purok_pulse_today as
with d as (select public.fn_ph_today() as day),
agg as (
  select
    p.id as purok_id, p.code, p.name,
    p.centroid_lat::float8 as lat, p.centroid_lng::float8 as lng,
    count(r.id)::int                                                        as total_ratings,
    count(distinct r.household_id)::int                                     as households_reporting,
    count(*) filter (where r.level = 'clear')::int                          as clear_count,
    count(*) filter (where r.level = 'cloudy')::int                         as cloudy_count,
    count(*) filter (where r.level = 'bad_taste_smell')::int                 as bad_count,
    count(*) filter (where r.level = 'no_supply')::int                      as no_supply_count,
    max(r.created_at)                                                       as last_rating_at
  from public.puroks p
  left join public.water_ratings r
    on r.purok_id = p.id
   and r.rating_date = (select day from d)
   and r.deleted_at is null
  where p.deleted_at is null
  group by p.id, p.code, p.name, p.centroid_lat, p.centroid_lng
)
select
  a.*,
  (select count(*) from public.households h
    where h.purok_id = a.purok_id and h.deleted_at is null)::int as households_total,
  case
    when a.total_ratings = 0 then 'nodata'
    when (a.cloudy_count + a.bad_count + a.no_supply_count) >= 3 then 'problem'
    when (a.cloudy_count + a.bad_count + a.no_supply_count)::numeric / a.total_ratings >= 0.6 then 'problem'
    when a.total_ratings >= 3 and a.clear_count::numeric / a.total_ratings >= 0.7 then 'good'
    else 'caution'
  end as heat
from agg a;

create or replace view public.v_purok_rating_trend as
select
  p.id as purok_id,
  p.name as purok_name,
  r.rating_date,
  count(*)::int as total_ratings,
  count(*) filter (where r.level = 'clear')::int as clear_count,
  count(*) filter (where r.level = 'cloudy')::int as cloudy_count,
  count(*) filter (where r.level = 'bad_taste_smell')::int as bad_count,
  count(*) filter (where r.level = 'no_supply')::int as no_supply_count
from public.water_ratings r
join public.puroks p on p.id = r.purok_id
where r.deleted_at is null and p.deleted_at is null
  and r.rating_date >= current_date - 29
group by p.id, p.name, r.rating_date;

create or replace view public.v_sanitation_scorecard as
with latest as (
  select distinct on (s.household_id) s.*
  from public.sanitation_records s
  where s.deleted_at is null
  order by s.household_id, s.survey_date desc, s.created_at desc
)
select
  p.id as purok_id,
  p.code,
  p.name as purok_name,
  count(h.id)::int as households,
  count(h.id) filter (where h.toilet_type in ('sanitary', 'shared'))::int as households_with_toilet,
  round(
    100.0 * count(h.id) filter (where h.toilet_type in ('sanitary', 'shared'))
    / nullif(count(h.id), 0), 1
  ) as toilet_coverage_pct,
  count(l.id) filter (where l.drainage_issue)::int as drainage_issues,
  count(l.id) filter (where l.open_defecation_observed)::int as open_defecation_sites,
  count(l.id) filter (where l.next_desludge_due is not null
                        and l.next_desludge_due <= current_date)::int as desludging_overdue,
  (select count(*) from public.incidents x
    where x.purok_id = p.id and x.deleted_at is null
      and x.category in ('clogged_drainage','open_defecation','overflowing_septic','dirty_water')
      and x.status not in ('resolved','closed'))::int as pending_sanitation_reports,
  (select count(*) from public.incidents x
    where x.purok_id = p.id and x.deleted_at is null
      and x.category in ('clogged_drainage','open_defecation','overflowing_septic','dirty_water')
      and x.status in ('resolved','closed'))::int as resolved_sanitation_reports,
  max(l.survey_date) as last_survey_date
from public.puroks p
left join public.households h on h.purok_id = p.id and h.deleted_at is null
left join latest l on l.household_id = h.id
where p.deleted_at is null
group by p.id, p.code, p.name;

create or replace view public.v_station_directory as
select
  s.id, s.code, s.name, s.owner_name, s.contact_number,
  s.purok_id, p.name as purok_name, s.address_line,
  s.gps_lat::float8 as lat, s.gps_lng::float8 as lng,
  s.permit_no, s.permit_status, s.permit_expires_on,
  s.last_inspection_at, s.checklist_score, s.community_rating, s.rating_count,
  s.photo_path, s.is_active, s.source_id,
  case
    when s.permit_status = 'expired'
      or (s.permit_expires_on is not null and s.permit_expires_on < current_date)
      then 'non_compliant'::public.compliance_badge
    else s.badge
  end as display_badge,
  case when s.permit_expires_on is null then null
       else (s.permit_expires_on - current_date) end as permit_days_left
from public.refilling_stations s
join public.puroks p on p.id = s.purok_id
where s.deleted_at is null;

create or replace view public.v_incident_sla as
select
  date_trunc('month', i.created_at)::date as month,
  i.purok_id,
  p.name as purok_name,
  i.category,
  count(*)::int as total,
  count(*) filter (where i.status in ('resolved','closed'))::int as resolved,
  count(*) filter (where i.status not in ('resolved','closed'))::int as open,
  round(avg(extract(epoch from (i.resolved_at - i.created_at)) / 3600)::numeric, 2)
    as avg_resolution_hours,
  round(avg(extract(epoch from (i.closed_at - i.created_at)) / 3600)::numeric, 2)
    as avg_close_hours
from public.incidents i
join public.puroks p on p.id = i.purok_id
where i.deleted_at is null
group by 1, 2, 3, 4;

create or replace view public.v_dashboard_kpis as
select
  (select count(*) from public.incidents
    where deleted_at is null and status not in ('closed','resolved'))::int as active_incidents,
  (select count(*) from public.incidents
    where deleted_at is null and status = 'submitted')::int as pending_reports,
  (select count(*) from public.water_sources
    where deleted_at is null and status = 'unsafe')::int as unsafe_sources,
  (select count(*) from public.water_ratings
    where deleted_at is null and rating_date = public.fn_ph_today())::int as ratings_today,
  (select round(avg(extract(epoch from (resolved_at - created_at)) / 3600)::numeric, 1)
     from public.incidents
    where resolved_at is not null and created_at > now() - interval '30 days') as avg_resolution_hours,
  (select count(*) from public.advisories
    where deleted_at is null and publish_at <= now()
      and (expires_at is null or expires_at > now()))::int as active_advisories,
  (select count(*) from public.refilling_stations
    where deleted_at is null and badge = 'non_compliant')::int as non_compliant_stations,
  (select coalesce(sum(case_count), 0) from public.illness_cases
    where deleted_at is null and onset_week >= current_date - 28)::int as illness_cases_4w;

-- Health × water correlation. Staff only: the WHERE clause is the boundary
-- because owner-rights views bypass RLS.
create or replace view public.v_purok_risk as
select
  p.id as purok_id,
  p.code,
  p.name as purok_name,
  coalesce(ill.cases, 0)::int as illness_cases_4w,
  coalesce(cmp.complaints, 0)::int as water_complaints_4w,
  coalesce(uns.unsafe_tests, 0)::int as unsafe_tests_30d,
  coalesce(pulse.total_ratings, 0)::int as ratings_today,
  coalesce(pulse.heat, 'nodata') as heat,
  least(100, greatest(0,
      coalesce(ill.cases, 0) * 8
    + coalesce(cmp.complaints, 0) * 5
    + coalesce(uns.unsafe_tests, 0) * 10
    + case coalesce(pulse.heat, 'nodata')
        when 'problem' then 15 when 'caution' then 5 else 0 end
  ))::int as risk_score,
  case
    when least(100, coalesce(ill.cases, 0) * 8 + coalesce(cmp.complaints, 0) * 5
                    + coalesce(uns.unsafe_tests, 0) * 10) >= 60 then 'high'
    when least(100, coalesce(ill.cases, 0) * 8 + coalesce(cmp.complaints, 0) * 5
                    + coalesce(uns.unsafe_tests, 0) * 10) >= 25 then 'moderate'
    else 'low'
  end as risk_level
from public.puroks p
left join (
  select purok_id, sum(case_count)::int as cases
  from public.illness_cases
  where deleted_at is null
    and onset_week >= (date_trunc('week', public.fn_ph_today())::date - 21)
  group by purok_id
) ill on ill.purok_id = p.id
left join (
  select purok_id, count(*)::int as complaints
  from public.incidents
  where deleted_at is null
    and created_at >= now() - interval '28 days'
    and category in ('dirty_water','contaminated_source','no_water','leak','broken_pipe')
  group by purok_id
) cmp on cmp.purok_id = p.id
left join (
  select purok_id, count(*)::int as unsafe_tests
  from public.water_tests
  where deleted_at is null and status = 'unsafe'
    and tested_at >= now() - interval '30 days'
  group by purok_id
) uns on uns.purok_id = p.id
left join public.v_purok_pulse_today pulse on pulse.purok_id = p.id
where p.deleted_at is null
  and (public.fn_is_admin() or public.fn_is_bhw());

-- The only staff channel to resident contact details: role + purok filtered.
create or replace view public.v_staff_resident_directory as
select
  u.id, u.full_name, u.mobile_number, u.address_line,
  u.purok_id, p.name as purok_name,
  u.household_id, h.code as household_code,
  u.status, u.language, u.created_at, u.last_seen_at
from public.users u
left join public.puroks p on p.id = u.purok_id
left join public.households h on h.id = u.household_id
where u.deleted_at is null
  and u.role_id = 'resident'
  and (
    public.fn_is_admin()
    or (public.fn_is_bhw() and u.purok_id = public.fn_current_purok())
  );

-- ---------------------------------------------------------------------------
-- View privileges
-- ---------------------------------------------------------------------------
grant select on
  public.v_purok_pulse_today,
  public.v_purok_rating_trend,
  public.v_sanitation_scorecard,
  public.v_station_directory
  to anon, authenticated;

grant select on
  public.v_incident_sla,
  public.v_dashboard_kpis,
  public.v_purok_risk,
  public.v_staff_resident_directory
  to authenticated;

-- ---------------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------------
grant execute on function public.fn_submit_rating(public.rating_level, text, text, numeric, numeric, text) to authenticated;
grant execute on function public.fn_confirm_resolution(uuid, boolean, text) to authenticated;
grant execute on function public.fn_transition_incident(uuid, public.incident_status, text, text, uuid) to authenticated;
grant execute on function public.fn_confirm_outage(uuid, public.outage_choice, text) to authenticated;
grant execute on function public.fn_publish_advisory(text, text, public.advisory_type, public.advisory_severity, uuid[], boolean, timestamptz) to authenticated;

revoke all on function public.fn_ingest_sms(text, text) from public;
grant execute on function public.fn_ingest_sms(text, text) to service_role;

commit;
