-- =============================================================================
-- WaterTrack · 0002_rls.sql
--
-- Security model
--   • Deny by default: RLS is enabled on all 19 tables; no policy = no access.
--   • Two independent checks: the SPA route guard hides UI, RLS enforces truth.
--   • Residents can only write rows that belong to their own auth.uid() and
--     household. Purok/household are always re-derived server-side.
--   • Health data (illness_cases) is staff-only. Aggregates are exposed through
--     owner-rights views that contain NO identifiers (see 0003).
--   • audit_logs is append-only: no INSERT/UPDATE/DELETE policy at all.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- Helper predicates (SECURITY DEFINER to avoid recursive RLS on public.users)
-- ---------------------------------------------------------------------------
create or replace function public.fn_current_app_user()
returns table (
  id uuid, role_id text, status public.user_status,
  purok_id uuid, household_id uuid, full_name text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select u.id, u.role_id, u.status, u.purok_id, u.household_id, u.full_name
  from public.users u
  where u.id = auth.uid() and u.deleted_at is null;
$$;

create or replace function public.fn_is_admin()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role_id = 'admin'
      and u.status = 'active'
      and u.deleted_at is null
  );
$$;

create or replace function public.fn_is_bhw()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role_id = 'bhw'
      and u.status = 'active'
      and u.deleted_at is null
  );
$$;

create or replace function public.fn_is_staff()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$ select public.fn_is_admin() or public.fn_is_bhw(); $$;

create or replace function public.fn_current_purok()
returns uuid
language sql stable security definer set search_path = public, pg_temp
as $$
  select u.purok_id from public.users u
  where u.id = auth.uid() and u.deleted_at is null and u.status = 'active';
$$;

create or replace function public.fn_current_household()
returns uuid
language sql stable security definer set search_path = public, pg_temp
as $$
  select u.household_id from public.users u
  where u.id = auth.uid() and u.deleted_at is null and u.status = 'active';
$$;

create or replace function public.fn_can_see_incident(p_incident_id uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.incidents i
    where i.id = p_incident_id
      and i.deleted_at is null
      and (
        public.fn_is_admin()
        or i.reporter_id = auth.uid()
        or i.assigned_to = auth.uid()
        or (public.fn_is_bhw() and i.purok_id = public.fn_current_purok())
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------------
alter table public.roles                enable row level security;
alter table public.puroks               enable row level security;
alter table public.households           enable row level security;
alter table public.users                enable row level security;
alter table public.water_sources        enable row level security;
alter table public.water_tests          enable row level security;
alter table public.water_ratings        enable row level security;
alter table public.incidents            enable row level security;
alter table public.incident_updates     enable row level security;
alter table public.outages              enable row level security;
alter table public.outage_confirmations enable row level security;
alter table public.refilling_stations   enable row level security;
alter table public.station_inspections  enable row level security;
alter table public.sanitation_records   enable row level security;
alter table public.illness_cases        enable row level security;
alter table public.advisories           enable row level security;
alter table public.notifications        enable row level security;
alter table public.audit_logs           enable row level security;
alter table public.settings             enable row level security;

-- ---------------------------------------------------------------------------
-- 1. ROLES — read-only reference data
-- ---------------------------------------------------------------------------
create policy roles_read on public.roles
  for select to authenticated using (deleted_at is null);
create policy roles_admin_write on public.roles
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 2. PUROKS — public geography, admin-managed
-- ---------------------------------------------------------------------------
create policy puroks_read on public.puroks
  for select to anon, authenticated using (deleted_at is null);
create policy puroks_admin_write on public.puroks
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 3. HOUSEHOLDS — own household, own purok (BHW), everything (Admin)
-- ---------------------------------------------------------------------------
create policy households_read on public.households
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or id = public.fn_current_household()
      or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
    )
  );

create policy households_insert on public.households
  for insert to authenticated
  with check (public.fn_is_staff());

create policy households_update on public.households
  for update to authenticated
  using (
    public.fn_is_admin()
    or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
  )
  with check (
    public.fn_is_admin()
    or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
  );

create policy households_delete on public.households
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 4. USERS
--    Row access: self or admin. Staff read resident contacts through the
--    v_staff_resident_directory view (role + purok filtered), not this table.
-- ---------------------------------------------------------------------------
create policy users_read_self_or_admin on public.users
  for select to authenticated
  using (deleted_at is null and (id = auth.uid() or public.fn_is_admin()));

create policy users_insert_admin on public.users
  for insert to authenticated
  with check (public.fn_is_admin());

create policy users_update_self_or_admin on public.users
  for update to authenticated
  using (deleted_at is null and (id = auth.uid() or public.fn_is_admin()))
  with check (id = auth.uid() or public.fn_is_admin());

create policy users_delete_admin on public.users
  for delete to authenticated using (public.fn_is_admin());

-- Self-service profile updates must never escalate role/status/purok on their
-- own; the trigger below rewrites those columns unless the caller is an admin.
create or replace function public.fn_guard_user_self_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- auth.uid() is null only for trusted server contexts (migrations, seed,
  -- service_role). RLS already blocks anonymous writes to this table.
  if auth.uid() is not null and not public.fn_is_admin() then
    if new.role_id is distinct from old.role_id
       or new.status is distinct from old.status
       or new.purok_id is distinct from old.purok_id
       or new.household_id is distinct from old.household_id
       or new.approved_by is distinct from old.approved_by then
      raise exception 'NOT_ALLOWED' using
        hint = 'Only an admin can change role, status, purok or household.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_guard_user_self_update
  before update on public.users
  for each row execute function public.fn_guard_user_self_update();

-- ---------------------------------------------------------------------------
-- 5. WATER SOURCES — public read (active + public), staff write
-- ---------------------------------------------------------------------------
create policy sources_read_public on public.water_sources
  for select to anon, authenticated
  using (deleted_at is null and is_active and is_public);

create policy sources_read_staff on public.water_sources
  for select to authenticated
  using (deleted_at is null and public.fn_is_staff());

create policy sources_insert_staff on public.water_sources
  for insert to authenticated with check (public.fn_is_staff());

create policy sources_update_staff on public.water_sources
  for update to authenticated
  using (deleted_at is null and public.fn_is_staff())
  with check (public.fn_is_staff());

create policy sources_delete_admin on public.water_sources
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 6. WATER TESTS — transparency: anyone may read published results
-- ---------------------------------------------------------------------------
create policy tests_read on public.water_tests
  for select to anon, authenticated using (deleted_at is null);

create policy tests_insert_staff on public.water_tests
  for insert to authenticated with check (public.fn_is_staff());

create policy tests_update_admin on public.water_tests
  for update to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy tests_delete_admin on public.water_tests
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 7. WATER RATINGS — own household only. Aggregates come from the heat-map
--    views, which contain no household identifiers.
-- ---------------------------------------------------------------------------
create policy ratings_read on public.water_ratings
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or user_id = auth.uid()
      or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
    )
  );

create policy ratings_insert_own on public.water_ratings
  for insert to authenticated
  with check (
    deleted_at is null
    and user_id = auth.uid()
    and household_id = public.fn_current_household()
    and purok_id = public.fn_current_purok()
    and created_via in ('app', 'sms')
  );

create policy ratings_update_own_same_day on public.water_ratings
  for update to authenticated
  using (
    deleted_at is null
    and user_id = auth.uid()
    and created_at > now() - interval '1 day'
  )
  with check (user_id = auth.uid());

create policy ratings_delete_admin on public.water_ratings
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 8. INCIDENTS — reporter, assignee, purok BHW, admin
-- ---------------------------------------------------------------------------
create policy incidents_read on public.incidents
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or reporter_id = auth.uid()
      or assigned_to = auth.uid()
      or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
    )
  );

create policy incidents_insert_own on public.incidents
  for insert to authenticated
  with check (
    deleted_at is null
    and reporter_id = auth.uid()
    and status = 'submitted'
    and origin in ('resident', 'bhw')
  );

-- Status changes go through fn_transition_incident() so the state machine and
-- timeline cannot be bypassed. Admins may still correct rows directly.
create policy incidents_update_admin on public.incidents
  for update to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy incidents_delete_admin on public.incidents
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 9. INCIDENT UPDATES — visible with the parent ticket; staff-authored
-- ---------------------------------------------------------------------------
create policy updates_read on public.incident_updates
  for select to authenticated
  using (
    deleted_at is null
    and is_public
    and public.fn_can_see_incident(incident_id)
  );

create policy updates_read_private on public.incident_updates
  for select to authenticated
  using (
    deleted_at is null
    and public.fn_is_staff()
    and public.fn_can_see_incident(incident_id)
  );

create policy updates_insert_staff on public.incident_updates
  for insert to authenticated
  with check (public.fn_is_staff() and public.fn_can_see_incident(incident_id));

-- ---------------------------------------------------------------------------
-- 10. OUTAGES — public board
-- ---------------------------------------------------------------------------
create policy outages_read on public.outages
  for select to anon, authenticated using (deleted_at is null);

create policy outages_admin_write on public.outages
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 11. OUTAGE CONFIRMATIONS — one per user per outage (upsert by RPC)
-- ---------------------------------------------------------------------------
create policy outage_confirm_read_own on public.outage_confirmations
  for select to authenticated
  using (
    deleted_at is null
    and (user_id = auth.uid() or public.fn_is_admin())
  );

create policy outage_confirm_insert_own on public.outage_confirmations
  for insert to authenticated
  with check (deleted_at is null and user_id = auth.uid());

create policy outage_confirm_update_own on public.outage_confirmations
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 12. REFILLING STATIONS — public directory
-- ---------------------------------------------------------------------------
create policy stations_read on public.refilling_stations
  for select to anon, authenticated using (deleted_at is null);

create policy stations_insert_admin on public.refilling_stations
  for insert to authenticated with check (public.fn_is_admin());

create policy stations_update_staff on public.refilling_stations
  for update to authenticated
  using (public.fn_is_staff()) with check (public.fn_is_staff());

create policy stations_delete_admin on public.refilling_stations
  for delete to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 13. STATION INSPECTIONS — public scores, staff evidence
-- ---------------------------------------------------------------------------
create policy inspections_read on public.station_inspections
  for select to anon, authenticated using (deleted_at is null);

create policy inspections_insert_staff on public.station_inspections
  for insert to authenticated with check (public.fn_is_staff());

create policy inspections_update_staff on public.station_inspections
  for update to authenticated
  using (public.fn_is_staff()) with check (public.fn_is_staff());

-- ---------------------------------------------------------------------------
-- 14. SANITATION RECORDS — household, purok BHW, admin
-- ---------------------------------------------------------------------------
create policy sanitation_read on public.sanitation_records
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or household_id = public.fn_current_household()
      or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
    )
  );

create policy sanitation_write_staff on public.sanitation_records
  for insert to authenticated with check (public.fn_is_staff());

create policy sanitation_update_staff on public.sanitation_records
  for update to authenticated
  using (public.fn_is_staff()) with check (public.fn_is_staff());

-- ---------------------------------------------------------------------------
-- 15. ILLNESS CASES — staff only, BHW limited to own purok.
--     Deliberately no reporter/patient identity columns exist.
-- ---------------------------------------------------------------------------
create policy illness_read_staff on public.illness_cases
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
    )
  );

create policy illness_insert_staff on public.illness_cases
  for insert to authenticated
  with check (
    public.fn_is_admin()
    or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
  );

create policy illness_update_staff on public.illness_cases
  for update to authenticated
  using (
    public.fn_is_admin()
    or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
  )
  with check (
    public.fn_is_admin()
    or (public.fn_is_bhw() and purok_id = public.fn_current_purok())
  );

-- ---------------------------------------------------------------------------
-- 16. ADVISORIES — published only; admin writes
-- ---------------------------------------------------------------------------
create policy advisories_read_published on public.advisories
  for select to anon, authenticated
  using (deleted_at is null and publish_at <= now());

create policy advisories_admin_read_all on public.advisories
  for select to authenticated using (public.fn_is_admin());

create policy advisories_admin_write on public.advisories
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 17. NOTIFICATIONS — own inbox only; system inserts via SECURITY DEFINER
-- ---------------------------------------------------------------------------
create policy notifications_read_own on public.notifications
  for select to authenticated
  using (deleted_at is null and user_id = auth.uid());

create policy notifications_update_own on public.notifications
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 18. AUDIT LOGS — admin read, nobody writes directly (triggers only).
--     No UPDATE or DELETE policy exists anywhere: append-only by construction.
-- ---------------------------------------------------------------------------
create policy audit_read_admin on public.audit_logs
  for select to authenticated using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- 19. SETTINGS — thresholds are readable by the app; admin writes
-- ---------------------------------------------------------------------------
create policy settings_read on public.settings
  for select to anon, authenticated using (deleted_at is null);

create policy settings_admin_write on public.settings
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- Privileges (RLS still filters every row)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.roles, public.puroks, public.water_sources,
  public.water_tests, public.outages, public.refilling_stations,
  public.station_inspections, public.advisories, public.settings
  to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

revoke all on public.audit_logs from anon;

commit;
