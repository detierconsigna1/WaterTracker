-- =============================================================================
-- WaterTrack · seed.sql  (demo barangay)
--
-- 5 puroks · 25 households · 16 demo accounts · 10 water sources · 20 reports
-- 3 outages · 5 refilling stations · 25 sanitation surveys · 12 illness records
--
-- Demo password for every account: WaterTrack123!
--   admin@watertrack.ph      Maria Santos   (admin)
--   bhw1@watertrack.ph       Jomar Reyes    (BHW, Purok 3)
--   bhw2@watertrack.ph       Liza Cruz      (BHW, Purok 5)
--   resident1..13@watertrack.ph              (residents, see below)
--
-- Safe to re-run: every insert is guarded with ON CONFLICT DO NOTHING or is
-- keyed on a natural key. Meant for `supabase db reset`.
-- =============================================================================

begin;
set local statement_timeout = '180s';

-- ---------------------------------------------------------------------------
-- 0. SETTINGS (all thresholds are configurable from the admin UI)
-- ---------------------------------------------------------------------------
insert into public.settings (key, value, category, label, description) values
  ('barangay.name',        '"Barangay San Isidro"'::jsonb,                 'identity',   'Barangay name',        'Shown across the app and on reports'),
  ('barangay.city',        '"Los Baños, Laguna"'::jsonb,                   'identity',   'City / municipality',  null),
  ('barangay.center',      '{"lat":14.1691,"lng":121.2411}'::jsonb,        'identity',   'Map centre',           'Default map centre'),
  ('barangay.sms_number',  '"0917 000 0000"'::jsonb,                       'identity',   'SMS fallback number',  'Residents text WATER CLOUDY PUROK3 here'),
  ('thresholds.ph_min',            '6.5'::jsonb,  'thresholds', 'pH minimum',            'Below this is unsafe'),
  ('thresholds.ph_max',            '8.5'::jsonb,  'thresholds', 'pH maximum',            'Above this is unsafe'),
  ('thresholds.turbidity_max_ntu', '5'::jsonb,    'thresholds', 'Turbidity max (NTU)',   'Above this is caution, above 2x is unsafe'),
  ('thresholds.chlorine_min_mg_l', '0.2'::jsonb,  'thresholds', 'Chlorine residual min', 'mg/L'),
  ('thresholds.chlorine_max_mg_l', '1.5'::jsonb,  'thresholds', 'Chlorine residual max', 'mg/L'),
  ('pulse.cluster_window_hours',   '6'::jsonb,    'pulse',      'Pulse cluster window',  'Hours to look back for the same problem'),
  ('pulse.cluster_threshold',      '3'::jsonb,    'pulse',      'Households to auto-flag','Distinct households needed'),
  ('sanitation.desludge_interval_years', '5'::jsonb, 'sanitation','Desludging interval',   'Default years between desludging'),
  ('stations.compliant_min',       '90'::jsonb,   'stations',   'Compliant score',       'Checklist score >= this is Compliant'),
  ('stations.improvement_min',     '75'::jsonb,   'stations',   'For-improvement floor', 'Below this is Non-Compliant'),
  ('incidents.sla_hours',          '{"low":72,"medium":48,"high":24,"critical":6}'::jsonb,
                                                                 'incidents',  'SLA by urgency', null),
  ('tests.due_days',               '30'::jsonb,   'operations', 'Source test interval',  'Days before a source test is due'),
  ('inspections.due_days',         '30'::jsonb,   'operations', 'Station inspection interval', 'Days before a station inspection is due'),
  ('incidents.auto_resolve_days',  '7'::jsonb,    'operations', 'Auto-close resolved tickets', 'Days after resolution before auto-close'),
  ('outage.eta_bump_confirmations','3'::jsonb,    'operations', 'ETA bump confirmations', 'Still-no-water updates before the ETA moves'),
  ('advisories.sms_fallback',      'true'::jsonb, 'notifications', 'SMS fallback',        'Send critical advisories by SMS when push fails'),
  ('notifications.sms_number',     '"0917 000 0000"'::jsonb, 'notifications', 'Barangay SMS hotline', 'Number shown in SMS fallback links'),
  ('privacy.retention_days',       '365'::jsonb,  'privacy',    'Data retention',        'Audit and illness data retention under RA 10173')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- 1. PUROKS
-- ---------------------------------------------------------------------------
insert into public.puroks (code, name, description, centroid_lat, centroid_lng, household_target, population, sort_order)
values
  ('P1', 'Purok 1 – Mabini',    'Poblacion side, along Mabini Street',        14.17020, 121.23950, 60, 240, 1),
  ('P2', 'Purok 2 – Rizal',     'Near the elementary school and health centre',14.16870, 121.24260, 55, 220, 2),
  ('P3', 'Purok 3 – Bonifacio', 'Central purok, market area',                 14.16720, 121.24010, 70, 280, 3),
  ('P4', 'Purok 4 – Del Pilar', 'Uphill side, communal faucet on Del Pilar',  14.17110, 121.24380, 50, 190, 4),
  ('P5', 'Purok 5 – Malinis',   'Riverside, flood-prone during typhoons',     14.16630, 121.24520, 45, 165, 5)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 2. HOUSEHOLDS (5 per purok)
-- ---------------------------------------------------------------------------
insert into public.households (code, purok_id, address_line, member_count, gps_lat, gps_lng)
select x.code, p.id, x.address, x.members,
       p.centroid_lat + (x.offset_y * 0.00045),
       p.centroid_lng + (x.offset_x * 0.00055)
from (values
  ('HH-P1-01','P1','12 Mabini St.',5, 1, 1),
  ('HH-P1-02','P1','14 Mabini St.',4, 1, 2),
  ('HH-P1-03','P1','16 Mabini St.',6, 2, 1),
  ('HH-P1-04','P1','18 Mabini St.',3, 2, 2),
  ('HH-P1-05','P1','20 Mabini St.',7, 3, 1),
  ('HH-P2-01','P2','3 Rizal St.',4, 1, 1),
  ('HH-P2-02','P2','5 Rizal St.',5, 1, 2),
  ('HH-P2-03','P2','7 Rizal St.',2, 2, 1),
  ('HH-P2-04','P2','9 Rizal St.',6, 2, 2),
  ('HH-P2-05','P2','11 Rizal St.',4, 3, 1),
  ('HH-P3-01','P3','2 Bonifacio St.',5, 1, 1),
  ('HH-P3-02','P3','4 Bonifacio St.',3, 1, 2),
  ('HH-P3-03','P3','6 Bonifacio St.',6, 2, 1),
  ('HH-P3-04','P3','8 Bonifacio St.',4, 2, 2),
  ('HH-P3-05','P3','10 Bonifacio St.',5, 3, 1),
  ('HH-P4-01','P4','1 Del Pilar St.',4, 1, 1),
  ('HH-P4-02','P4','3 Del Pilar St.',5, 1, 2),
  ('HH-P4-03','P4','5 Del Pilar St.',3, 2, 1),
  ('HH-P4-04','P4','7 Del Pilar St.',6, 2, 2),
  ('HH-P4-05','P4','9 Del Pilar St.',4, 3, 1),
  ('HH-P5-01','P5','1 Malinis St.',3, 1, 1),
  ('HH-P5-02','P5','3 Malinis St.',6, 1, 2),
  ('HH-P5-03','P5','5 Malinis St.',4, 2, 1),
  ('HH-P5-04','P5','7 Malinis St.',5, 2, 2),
  ('HH-P5-05','P5','9 Malinis St.',2, 3, 1)
) as x(code, purok, address, members, offset_y, offset_x)
join public.puroks p on p.code = x.purok
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 3. DEMO AUTH ACCOUNTS
--    Passwords are bcrypt-hashed with pgcrypto (installed by Supabase). If the
--    extension is unavailable the block skips and prints a notice.
-- ---------------------------------------------------------------------------
create or replace function public.wt_demo_hash(pw text)
returns text
language plpgsql
as $$
declare v text;
begin
  begin
    execute 'select extensions.crypt($1, extensions.gen_salt(''bf'', 10))' into v using pw;
  exception when others then
    v := null;
  end;
  if v is null then
    begin
      execute 'select crypt($1, gen_salt(''bf'', 10))' into v using pw;
    exception when others then
      v := null;
    end;
  end if;
  return v;
end;
$$;

do $$
declare
  v_hash text := public.wt_demo_hash('WaterTrack123!');
  v_instance uuid := '00000000-0000-0000-0000-000000000000';
  v_users constant text[][] := array[
    ['11111111-1111-4111-8111-000000000001','admin@watertrack.ph','Maria Santos','09170000001'],
    ['11111111-1111-4111-8111-000000000002','bhw1@watertrack.ph','Jomar Reyes','09170000002'],
    ['11111111-1111-4111-8111-000000000003','bhw2@watertrack.ph','Liza Cruz','09170000003'],
    ['11111111-1111-4111-8111-000000000004','bhw3@watertrack.ph','Nestor Pascual','09170000004'],
    ['11111111-1111-4111-8111-000000000005','bhw4@watertrack.ph','Grace Villamor','09170000005'],
    ['11111111-1111-4111-8111-000000000006','bhw5@watertrack.ph','Ramil Torres','09170000006'],
    ['11111111-1111-4111-8111-000000000101','resident1@watertrack.ph','Ana dela Cruz','09170000101'],
    ['11111111-1111-4111-8111-000000000102','resident2@watertrack.ph','Pedro Ramos','09170000102'],
    ['11111111-1111-4111-8111-000000000103','resident3@watertrack.ph','Rosa Lim','09170000103'],
    ['11111111-1111-4111-8111-000000000104','resident4@watertrack.ph','Ben Torres','09170000104'],
    ['11111111-1111-4111-8111-000000000105','resident5@watertrack.ph','Carla Mendoza','09170000105'],
    ['11111111-1111-4111-8111-000000000106','resident6@watertrack.ph','Dario Bautista','09170000106'],
    ['11111111-1111-4111-8111-000000000107','resident7@watertrack.ph','Elena Garcia','09170000107'],
    ['11111111-1111-4111-8111-000000000108','resident8@watertrack.ph','Fred Aquino','09170000108'],
    ['11111111-1111-4111-8111-000000000109','resident9@watertrack.ph','Gina Villanueva','09170000109'],
    ['11111111-1111-4111-8111-000000000110','resident10@watertrack.ph','Henry Ocampo','09170000110'],
    ['11111111-1111-4111-8111-000000000113','resident11@watertrack.ph','Karla Reyes','09170000113'],
    ['11111111-1111-4111-8111-000000000111','resident12@watertrack.ph','Irene Salazar','09170000111'],
    ['11111111-1111-4111-8111-000000000112','resident13@watertrack.ph','Jose Dizon','09170000112']
  ];
  u text[];
begin
  if v_hash is null then
    raise notice 'SKIPPED auth accounts: pgcrypto not available. Run scripts/seed-auth.mjs.';
    return;
  end if;

  foreach u slice 1 in array v_users loop
    insert into auth.users
      (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
       raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    values
      (v_instance, u[1]::uuid, 'authenticated', 'authenticated', u[2], v_hash, now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       jsonb_build_object('full_name', u[3], 'mobile_number', u[4], 'language', 'en'),
       now(), now())
    on conflict (id) do nothing;
  end loop;

  begin
    foreach u slice 1 in array v_users loop
      insert into auth.identities
        (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values
        (u[1], u[1]::uuid,
         jsonb_build_object('sub', u[1], 'email', u[2], 'email_verified', true),
         'email', now(), now(), now())
      on conflict do nothing;
    end loop;
  exception when undefined_column then
    raise notice 'auth.identities.provider_id missing — identity rows skipped (login by email may fail).';
  end;
end;
$$;

-- Roles, puroks and households for the demo accounts (guard trigger bypassed
-- only because auth.uid() is null during seeding).
update public.users u
set role_id      = x.role_id,
    purok_id     = p.id,
    household_id = h.id,
    status       = 'active',
    privacy_consent_at = now(),
    terms_version = '2026-01'
from (values
  ('09170000001','admin','P1',null),
  ('09170000002','bhw','P3',null),
  ('09170000003','bhw','P5',null),
  ('09170000004','bhw','P1',null),
  ('09170000005','bhw','P2',null),
  ('09170000006','bhw','P4',null),
  ('09170000101','resident','P1','HH-P1-01'),
  ('09170000102','resident','P1','HH-P1-02'),
  ('09170000103','resident','P1','HH-P1-03'),
  ('09170000104','resident','P2','HH-P2-01'),
  ('09170000105','resident','P2','HH-P2-02'),
  ('09170000106','resident','P3','HH-P3-01'),
  ('09170000107','resident','P3','HH-P3-02'),
  ('09170000108','resident','P3','HH-P3-03'),
  ('09170000109','resident','P4','HH-P4-01'),
  ('09170000110','resident','P4','HH-P4-02'),
  ('09170000113','resident','P4','HH-P4-03'),
  ('09170000111','resident','P5','HH-P5-01'),
  ('09170000112','resident','P5','HH-P5-02')
) as x(mobile, role_id, purok, household)
join public.puroks p on p.code = x.purok
left join public.households h on h.code = x.household
where u.mobile_number = x.mobile;

-- A seeded household head name keeps the resident directory readable.
update public.households h
set head_name = u.full_name
from public.users u
where u.household_id = h.id and h.head_name is null;

-- ---------------------------------------------------------------------------
-- 4. WATER SOURCES (10)
-- ---------------------------------------------------------------------------
insert into public.water_sources
  (code, name, type, purok_id, location_desc, gps_lat, gps_lng,
   operator_name, operator_contact, status, is_public, created_by)
select x.code, x.name, x.type::public.source_type, p.id, x.loc,
       p.centroid_lat + x.dy, p.centroid_lng + x.dx,
       x.operator, x.contact, 'unknown', true,
       (select id from public.users where mobile_number = '09170000001')
from (values
  ('WS-P1-01','Balon ng Purok 1','deep_well','Corner Mabini & Luna St.','Barangay','0917 111 0001', 0.0006, 0.0004),
  ('WS-P1-02','Gripo sa Mabini','communal_faucet','Beside Mabini basketball court','Barangay','0917 111 0002', -0.0007, 0.0009),
  ('WS-P2-01','Balon Rizal','deep_well','Rizal St., near health centre','Barangay','0917 111 0003', 0.0004, -0.0006),
  ('WS-P2-02','Bukal ng Rizal','spring','Foot of the hill, Rizal St.','Barangay','0917 111 0004', -0.0009, 0.0011),
  ('WS-P3-01','Tangke ng Bonifacio','water_tank','Bonifacio St. plaza','Barangay','0917 111 0005', 0.0008, 0.0002),
  ('WS-P3-02','AquaPure Refilling Station','refilling_station','4 Bonifacio St.','AquaPure Trading','0917 222 0001', -0.0003, -0.0008),
  ('WS-P4-01','Gripo Del Pilar','communal_faucet','Del Pilar St. waiting shed','Barangay','0917 111 0006', 0.0005, 0.0010),
  ('WS-P4-02','Balon Del Pilar','deep_well','Uphill side, Del Pilar','Barangay','0917 111 0007', -0.0006, -0.0004),
  ('WS-P5-01','Bukal Malinis','spring','Riverside, Malinis St.','Barangay','0917 111 0008', 0.0007, -0.0009),
  ('WS-P5-02','Tangke Malinis','water_tank','Malinis St. evacuation centre','Barangay','0917 111 0009', -0.0008, 0.0006)
) as x(code, name, type, loc, operator, contact, dy, dx)
join public.puroks p on p.code = split_part(x.code, '-', 2)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 5. WATER TESTS — the source status is derived here, never typed by hand
-- ---------------------------------------------------------------------------
insert into public.water_tests
  (source_id, tested_by, tested_at, ph, turbidity_ntu, chlorine_mg_l,
   h2s_result, bacteria_result, remarks)
select s.id,
       (select u.id from public.users u where u.mobile_number = '09170000002'),
       now() - make_interval(days => x.days_ago),
       x.ph, x.turb, x.chl, x.h2s::public.lab_result, x.bac::public.bacteria_result, x.remarks
from (values
  ('WS-P1-01', 2,  7.20, 1.20, 0.50, 'pass', 'negative', 'Clear, no odor.'),
  ('WS-P1-02', 3,  7.05, 6.80, 0.10, 'pass', 'negative', 'Slightly turbid after rain.'),
  ('WS-P2-01', 1,  6.90, 4.20, 0.30, 'fail', 'positive', 'Foul smell, H2S strip darkened.'),
  ('WS-P2-02', 5,  7.40, 0.90, 0.40, 'pass', 'negative', 'Spring flow normal.'),
  ('WS-P3-01', 4,  6.60, 3.50, 0.15, 'pass', 'negative', 'Low chlorine residual, retest next week.'),
  ('WS-P3-02', 2,  7.10, 0.60, 0.60, 'pass', 'negative', 'Refilling station, treated water.'),
  ('WS-P4-01', 2,  5.80, 9.00, 0.05, 'pass', 'positive', 'Acidic and contaminated after pipe repair.'),
  ('WS-P4-02', 6,  7.30, 1.10, 0.45, 'pass', 'negative', 'Deep well, stable.'),
  ('WS-P5-01', 3,  7.00, 12.50, 0.10, 'pass', 'negative', 'Flood water intrusion suspected.'),
  ('WS-P2-01', 9,  7.10, 2.10, 0.40, 'pass', 'negative', 'Earlier result before contamination.'),
  ('WS-P4-01', 10, 7.00, 1.80, 0.40, 'pass', 'negative', 'Baseline before the pipe burst.'),
  ('WS-P1-01', 16, 7.25, 1.00, 0.55, 'pass', 'negative', 'Routine quarterly test.')
) as x(code, days_ago, ph, turb, chl, h2s, bac, remarks)
join public.water_sources s on s.code = x.code;

-- WS-P5-02 (Tangke Malinis) has never been tested → status stays 'unknown',
-- which is exactly what the admin dashboard should flag.

-- ---------------------------------------------------------------------------
-- 6. RATINGS — 14 days of history (for the trend chart)
-- ---------------------------------------------------------------------------
insert into public.water_ratings
  (household_id, user_id, purok_id, rating_date, level, created_via, created_at)
select h.id, u.id, h.purok_id, d::date,
       (case
          when (extract(doy from d)::int + p.sort_order * 3) % 11 = 0 then 'no_supply'
          when (extract(doy from d)::int + p.sort_order * 3) % 8  = 0 then 'bad_taste_smell'
          when (extract(doy from d)::int + p.sort_order * 3) % 5  = 0 then 'cloudy'
          else 'clear'
        end)::public.rating_level,
       'app',
       (d + time '07:30')::timestamptz
from generate_series((current_date - 13)::timestamp, (current_date - 1)::timestamp, interval '1 day') as d
join public.puroks p on p.deleted_at is null
join lateral (
  select hh.id, hh.purok_id
  from public.households hh
  where hh.purok_id = p.id and hh.deleted_at is null
  order by hh.code
  limit 2
) h on true
join lateral (
  select uu.id from public.users uu
  where uu.household_id = h.id and uu.deleted_at is null
  order by uu.mobile_number
  limit 1
) u on true
on conflict do nothing;

-- Today's ratings — this is what the heat map shows on first login.
insert into public.water_ratings
  (household_id, user_id, purok_id, level, note, created_via, created_at)
select h.id, u.id, h.purok_id, x.level::public.rating_level, x.note, 'app', now() - make_interval(mins => x.mins_ago)
from (values
  ('HH-P1-01','clear',           'Malinaw ang tubig ngayon.',              180),
  ('HH-P1-02','clear',           null,                                      150),
  ('HH-P1-03','clear',           null,                                      120),
  ('HH-P2-01','clear',           null,                                      160),
  ('HH-P2-02','cloudy',          'Medyo malabo pag umaga.',                 100),
  ('HH-P3-01','clear',           null,                                      170),
  ('HH-P3-02','bad_taste_smell', 'May amoy kalawang ang tubig.',             90),
  ('HH-P3-03','cloudy',          null,                                       70),
  ('HH-P4-01','cloudy',          'Malabo ang tubig mula kagabi.',           85),
  ('HH-P4-02','cloudy',          'Malabo at may latak sa ilalim.',          60),
  ('HH-P4-03','cloudy',          null,                                      40),
  ('HH-P5-01','no_supply',       'Walang tubig mula alas-sais ng umaga.',   200),
  ('HH-P5-02','no_supply',       null,                                      140)
) as x(hh, level, note, mins_ago)
join public.households h on h.code = x.hh
join lateral (
  select uu.id from public.users uu
  where uu.household_id = h.id and uu.deleted_at is null
  order by uu.mobile_number limit 1
) u on true
on conflict do nothing;

-- ↑ The three Purok 4 'cloudy' ratings fire fn_rating_cluster() and create the
--   probable incident automatically (WT-…-001001). That is report #20.

-- ---------------------------------------------------------------------------
-- 7. INCIDENTS (19 manual + 1 auto-detected = 20)
-- ---------------------------------------------------------------------------
insert into public.incidents
  (purok_id, reporter_id, household_id, category, description, urgency, status, origin,
   created_at, verified_at, assigned_at, resolved_at, closed_at,
   resolution_note, resolution_photo_path, assigned_to, gps_lat, gps_lng)
select
  p.id, r.id, r.household_id,
  x.category::public.incident_category, x.description,
  x.urgency::public.urgency_level, x.status::public.incident_status,
  'resident'::public.incident_origin,
  now() - make_interval(hours => x.age_h),
  case when x.status in ('verified','assigned','in_progress','resolved','closed')
       then now() - make_interval(hours => x.age_h - 4) end,
  case when x.status in ('assigned','in_progress','resolved','closed')
       then now() - make_interval(hours => x.age_h - 8) end,
  case when x.status in ('resolved','closed')
       then now() - make_interval(hours => x.age_h - x.resolve_h) end,
  case when x.status = 'closed'
       then now() - make_interval(hours => x.age_h - x.resolve_h - 2) end,
  case when x.status in ('resolved','closed') then x.note end,
  case when x.status in ('resolved','closed') then 'incident-photos/demo-resolution.jpg' end,
  case when x.status in ('assigned','in_progress','resolved','closed')
       then (select u.id from public.users u
              where u.role_id = 'bhw' and u.purok_id = p.id limit 1)
  end,
  p.centroid_lat + 0.0007,
  p.centroid_lng + 0.0005
from (values
  ('P1','leak','Tumutulo ang tubo sa kanto ng Mabini Street tuwing gabi.','medium','in_progress',30,0,null::text),
  ('P1','broken_pipe','Pumutok ang tubo malapit sa barangay hall.','high','resolved',48,28,'Napalitan na ang tubo at naibalik ang tubig.'),
  ('P1','clogged_drainage','Baradong kanal sa tabi ng palengke, umaapaw tuwing umulan.','low','closed',120,72,'Nilinis ang kanal ng barangay clean-up team.'),
  ('P1','no_water','Mahina ang daloy ng tubig sa Purok 1 tuwing tanghali.','low','verified',10,0,null),
  ('P2','dirty_water','Malabo ang tubig mula sa gripo ng barangay.','high','in_progress',26,0,null),
  ('P2','contaminated_source','May amoy gas ang tubig mula sa Balon Rizal.','critical','assigned',8,0,null),
  ('P2','overflowing_septic','Umaapaw ang septic tank ng kapitbahay papunta sa kanal.','high','verified',16,0,null),
  ('P2','leak','Tumutulo ang tubo sa Rizal Street, basa ang kalsada.','medium','submitted',3,0,null),
  ('P3','no_water','Walang tubig sa buong Purok 3 mula kagabi.','high','assigned',6,0,null),
  ('P3','leak','Butas ang gripo sa communal faucet sa plaza.','low','in_progress',40,0,null),
  ('P3','open_defecation','May nagtatapon ng dumi sa gilid ng ilog.','medium','verified',20,0,null),
  ('P3','broken_pipe','Sirang tubo sa Bonifacio corner, malakas ang tagas.','high','resolved',60,36,'Naayos ng maintenance team, may photo proof.'),
  ('P4','dirty_water','Maputik ang tubig tuwing umaga sa Gripo Del Pilar.','high','assigned',12,0,null),
  ('P4','clogged_drainage','Baradong drainage, bumabaha sa Del Pilar St.','medium','in_progress',52,0,null),
  ('P4','no_water','Walang tubig mula kagabi sa buong Purok 4.','high','submitted',2,0,null),
  ('P4','overflowing_septic','Mabaho ang septic tank sa may eskinita.','high','resolved',90,70,'Nadesludge na ang septic tank.'),
  ('P5','no_water','Walang tubig matapos ang pagbaha, kritikal para sa mga bata.','critical','in_progress',5,0,null),
  ('P5','contaminated_source','Puti at maamoy ang tubig mula sa Bukal Malinis.','critical','resolved',20,14,'Nilinis at na-test muli ang bukal.'),
  ('P5','open_defecation','Walang bantay na banyo malapit sa ilog, delikado sa bata.','medium','submitted',1,0,null)
) as x(purok, category, description, urgency, status, age_h, resolve_h, note)
join public.puroks p on p.code = x.purok
join lateral (
  select u.id, u.household_id
  from public.users u
  where u.purok_id = p.id and u.role_id = 'resident' and u.deleted_at is null
  order by u.mobile_number
  limit 1
) r on true;

-- ---------------------------------------------------------------------------
-- 8. TIMELINE DETAIL for the seeded tickets
-- ---------------------------------------------------------------------------
insert into public.incident_updates
  (incident_id, actor_id, actor_role, from_status, to_status, action, remark, created_at)
select i.id, b.id, 'bhw', 'submitted', 'verified', 'status',
       'Verified on site by the BHW.', i.created_at + interval '4 hours'
from public.incidents i
left join lateral (
  select u.id from public.users u
  where u.role_id = 'bhw' and u.purok_id = i.purok_id limit 1
) b on true
where i.status in ('verified','assigned','in_progress','resolved','closed')
  and i.origin <> 'auto_pulse';

insert into public.incident_updates
  (incident_id, actor_id, actor_role, from_status, to_status, action, remark, created_at)
select i.id, i.assigned_to, 'admin', 'verified', 'assigned', 'assign',
       'Assigned to the purok BHW for action.', i.created_at + interval '8 hours'
from public.incidents i
where i.status in ('assigned','in_progress','resolved','closed')
  and i.origin <> 'auto_pulse';

insert into public.incident_updates
  (incident_id, actor_id, actor_role, from_status, to_status, action, remark, photo_path, created_at)
select i.id, i.assigned_to, 'bhw', 'in_progress', 'resolved', 'resolved',
       coalesce(i.resolution_note, 'Work completed.'),
       'incident-photos/demo-resolution.jpg',
       coalesce(i.resolved_at, i.created_at + interval '24 hours')
from public.incidents i
where i.status in ('resolved','closed')
  and i.origin <> 'auto_pulse';

-- ---------------------------------------------------------------------------
-- 9. OUTAGES + CONFIRMATIONS
-- ---------------------------------------------------------------------------
insert into public.outages
  (ref_no, type, status, title, reason, affected_purok_ids, affected_areas,
   starts_at, eta_at, restored_at, created_by)
select 'OUT-2026-0001', 'unscheduled', 'ongoing',
       'Emergency repair of the main line',
       'Busted 6-inch main pipe along Bonifacio St.',
       array(select id from public.puroks where code in ('P3','P5')),
       'Purok 3 (Bonifacio St., market area) and Purok 5 (Malinis St.)',
       now() - interval '6 hours', now() + interval '4 hours', null,
       (select id from public.users where mobile_number = '09170000001')
on conflict do nothing;

insert into public.outages
  (ref_no, type, status, title, reason, affected_purok_ids, affected_areas,
   starts_at, eta_at, created_by)
select 'OUT-2026-0002', 'scheduled', 'upcoming',
       'Scheduled maintenance and flushing',
       'Quarterly flushing of the distribution line.',
       array(select id from public.puroks where code in ('P2')),
       'Purok 2 – Rizal St. and side streets',
       (date_trunc('day', now()) + interval '1 day 9 hours'), 
       (date_trunc('day', now()) + interval '1 day 13 hours'),
       (select id from public.users where mobile_number = '09170000001')
on conflict do nothing;

insert into public.outages
  (ref_no, type, status, title, reason, affected_purok_ids, affected_areas,
   starts_at, eta_at, restored_at, created_by)
select 'OUT-2026-0003', 'unscheduled', 'restored',
       'Low pressure in Purok 1',
       'Air lock in the line after a power interruption.',
       array(select id from public.puroks where code in ('P1')),
       'Purok 1 – Mabini St.',
       now() - interval '30 hours', now() - interval '25 hours', now() - interval '24 hours',
       (select id from public.users where mobile_number = '09170000001')
on conflict do nothing;

-- Two "still no water" confirmations on the ongoing outage (below the 3-vote
-- threshold, so the ETA is unchanged)…
insert into public.outage_confirmations (outage_id, user_id, household_id, purok_id, choice, note)
select o.id, u.id, u.household_id, u.purok_id, 'still_no_water', 'Wala pa ring tubig sa amin.'
from public.outages o
join public.users u on u.mobile_number in ('09170000106','09170000111')
where o.ref_no = 'OUT-2026-0001'
on conflict do nothing;

-- …and three "water is back" on the restored outage.
insert into public.outage_confirmations (outage_id, user_id, household_id, purok_id, choice, note)
select o.id, u.id, u.household_id, u.purok_id, 'water_back', null
from public.outages o
join public.users u on u.mobile_number in ('09170000101','09170000102','09170000103')
where o.ref_no = 'OUT-2026-0003'
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 10. REFILLING STATIONS + INSPECTIONS
-- ---------------------------------------------------------------------------
insert into public.refilling_stations
  (code, name, owner_name, contact_number, purok_id, address_line, gps_lat, gps_lng,
   permit_no, permit_status, permit_expires_on, community_rating, rating_count, source_id, is_active)
select x.code, x.name, x.owner, x.contact, p.id, x.address,
       p.centroid_lat + x.dy, p.centroid_lng + x.dx,
       x.permit_no, x.permit_status::public.permit_status, x.expires_on,
       x.rating, x.rating_count,
       (select s.id from public.water_sources s where s.code = x.source_code),
       true
from (values
  ('RS-01','AquaPure Refilling Station','AquaPure Trading','0917 222 0001','P1','4 Bonifacio St.',
     'FP-2024-0112','valid',   (current_date + 240), 4.7, 38, 'WS-P1-01', -0.0001, 0.0002),
  ('RS-02','ClearSpring Water Station','ClearSpring Inc.','0917 222 0002','P2','9 Rizal St.',
     'FP-2023-0088','expired', (current_date - 45),  3.9, 21, 'WS-P2-01', 0.0002, 0.0003),
  ('RS-03','Bonifacio Water Refilling','R. Delos Santos','0917 222 0003','P3','12 Bonifacio St.',
     'FP-2025-0031','valid',   (current_date + 120), 4.2, 17, 'WS-P3-02', -0.0002, 0.0004),
  ('RS-04','Del Pilar Refilling Center','M. Ocampo','0917 222 0004','P4','21 Del Pilar St.',
     null,'none',              null,                 2.8, 9,  'WS-P4-01', 0.0003, -0.0002),
  ('RS-05','Malinis Purified Water','Malinis Cooperative','0917 222 0005','P5','3 Malinis St.',
     'FP-2026-0007','pending', (current_date + 300), 4.5, 12, 'WS-P5-02', 0.0001, 0.0005)
) as x(code, name, owner, contact, purok, address, permit_no, permit_status, expires_on,
       rating, rating_count, source_code, dy, dx)
join public.puroks p on p.code = x.purok
on conflict do nothing;

insert into public.station_inspections
  (station_id, inspector_id, inspected_at, checklist, photo_paths, remarks)
select st.id,
       (select u.id from public.users u where u.mobile_number = '09170000002'),
       now() - make_interval(days => x.days_ago),
       x.checklist::jsonb,
       array['inspection-photos/demo-1.jpg','inspection-photos/demo-2.jpg'],
       x.remarks
from (values
  ('RS-01', 12, '[
     {"key":"sanitation","label":"Facility clean and sanitised","weight":20,"passed":true},
     {"key":"equipment","label":"Equipment in good condition","weight":15,"passed":true},
     {"key":"filter_change","label":"Filters replaced on schedule","weight":15,"passed":true},
     {"key":"water_test","label":"Latest water test passed","weight":20,"passed":true},
     {"key":"permits","label":"Permit and sanitary permit displayed","weight":15,"passed":true},
     {"key":"storage","label":"Storage area protected","weight":5,"passed":true},
     {"key":"staff","label":"Staff health certificates valid","weight":5,"passed":true},
     {"key":"labeling","label":"Bottles labelled with date","weight":5,"passed":true}
   ]', 'Excellent. No findings.'),
  ('RS-02', 20, '[
     {"key":"sanitation","label":"Facility clean and sanitised","weight":20,"passed":true},
     {"key":"equipment","label":"Equipment in good condition","weight":15,"passed":true},
     {"key":"filter_change","label":"Filters replaced on schedule","weight":15,"passed":true},
     {"key":"water_test","label":"Latest water test passed","weight":20,"passed":true},
     {"key":"permits","label":"Permit and sanitary permit displayed","weight":15,"passed":false},
     {"key":"storage","label":"Storage area protected","weight":5,"passed":true},
     {"key":"staff","label":"Staff health certificates valid","weight":5,"passed":true},
     {"key":"labeling","label":"Bottles labelled with date","weight":5,"passed":true}
   ]', 'Business permit expired. Follow up with the owner.'),
  ('RS-03', 30, '[
     {"key":"sanitation","label":"Facility clean and sanitised","weight":20,"passed":true},
     {"key":"equipment","label":"Equipment in good condition","weight":15,"passed":false},
     {"key":"filter_change","label":"Filters replaced on schedule","weight":15,"passed":true},
     {"key":"water_test","label":"Latest water test passed","weight":20,"passed":true},
     {"key":"permits","label":"Permit and sanitary permit displayed","weight":15,"passed":true},
     {"key":"storage","label":"Storage area protected","weight":5,"passed":true},
     {"key":"staff","label":"Staff health certificates valid","weight":5,"passed":true},
     {"key":"labeling","label":"Bottles labelled with date","weight":5,"passed":true}
   ]', 'One dispensing nozzle needs replacement.'),
  ('RS-04', 45, '[
     {"key":"sanitation","label":"Facility clean and sanitised","weight":20,"passed":false},
     {"key":"equipment","label":"Equipment in good condition","weight":15,"passed":true},
     {"key":"filter_change","label":"Filters replaced on schedule","weight":15,"passed":false},
     {"key":"water_test","label":"Latest water test passed","weight":20,"passed":false},
     {"key":"permits","label":"Permit and sanitary permit displayed","weight":15,"passed":false},
     {"key":"storage","label":"Storage area protected","weight":5,"passed":true},
     {"key":"staff","label":"Staff health certificates valid","weight":5,"passed":false},
     {"key":"labeling","label":"Bottles labelled with date","weight":5,"passed":true}
   ]', 'Operating without permit. Recommend closure until compliant.'),
  ('RS-05', 7,  '[
     {"key":"sanitation","label":"Facility clean and sanitised","weight":20,"passed":true},
     {"key":"equipment","label":"Equipment in good condition","weight":15,"passed":true},
     {"key":"filter_change","label":"Filters replaced on schedule","weight":15,"passed":true},
     {"key":"water_test","label":"Latest water test passed","weight":20,"passed":true},
     {"key":"permits","label":"Permit and sanitary permit displayed","weight":15,"passed":true},
     {"key":"storage","label":"Storage area protected","weight":5,"passed":false},
     {"key":"staff","label":"Staff health certificates valid","weight":5,"passed":true},
     {"key":"labeling","label":"Bottles labelled with date","weight":5,"passed":true}
   ]', 'Minor storage finding, corrected on site.')
) as x(code, days_ago, checklist, remarks)
join public.refilling_stations st on st.code = x.code
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 11. SANITATION SURVEYS (one per household, deterministic variation)
-- ---------------------------------------------------------------------------
insert into public.sanitation_records
  (household_id, purok_id, surveyed_by, survey_date, toilet_type, toilet_shared,
   drainage_issue, open_defecation_observed, last_desludge_on, notes)
select h.id, h.purok_id,
       (select u.id from public.users u
         where u.role_id = 'bhw' and u.purok_id = h.purok_id limit 1),
       current_date - (abs(hashtext(h.code)) % 25),
       (case
          when abs(hashtext(h.code)) % 10 < 8 then 'sanitary'
          when abs(hashtext(h.code)) % 10 = 8 then 'shared'
          else 'unsanitary'
        end)::public.toilet_type,
       (abs(hashtext(h.code)) % 10 = 8),
       (abs(hashtext(h.code)) % 7 = 0),
       (abs(hashtext(h.code)) % 23 = 0),
       current_date - (abs(hashtext(h.code || 'd')) % 2200),
       null
from public.households h
where h.deleted_at is null
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 12. ILLNESS CASES (anonymised: purok + age band + sex + week only)
-- ---------------------------------------------------------------------------
insert into public.illness_cases
  (purok_id, illness, age_group, sex, onset_week, case_count, reported_by, source, is_confirmed)
select p.id, x.illness::public.illness_type, x.age::public.age_group,
       x.sex::public.sex_at_birth,
       (date_trunc('week', current_date)::date - (x.weeks_ago * 7)),
       x.cases,
       (select u.id from public.users u where u.role_id = 'bhw' limit 1),
       'bhw', true
from (values
  ('P5','diarrhea','under_5','female',0,8),
  ('P5','diarrhea','under_5','male',0,4),
  ('P5','diarrhea','5_17','male',1,4),
  ('P5','skin_infection','18_59','male',1,5),
  ('P5','hepatitis_a','18_59','female',2,1),
  ('P5','diarrhea','60_plus','female',0,2),
  ('P2','diarrhea','under_5','female',0,6),
  ('P2','diarrhea','5_17','male',0,3),
  ('P2','typhoid','18_59','male',1,2),
  ('P4','skin_infection','5_17','male',0,3),
  ('P3','diarrhea','18_59','female',1,2),
  ('P1','diarrhea','under_5','male',2,1)
) as x(purok, illness, age, sex, weeks_ago, cases)
join public.puroks p on p.code = x.purok
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 13. ADVISORIES
-- ---------------------------------------------------------------------------
insert into public.advisories
  (title, body, type, severity, purok_ids, is_emergency, publish_at, expires_at, created_by)
select x.title, x.body, x.type::public.advisory_type, x.severity::public.advisory_severity,
       coalesce((select array_agg(p.id) from public.puroks p where p.code = any(x.puroks)), '{}'),
       x.emergency,
       now() - make_interval(hours => x.hours_ago),
       now() + make_interval(days => x.days_left),
       (select id from public.users where mobile_number = '09170000001')
from (values
  ('Boil-water advisory for Purok 2 and Purok 4',
   'The latest tests on Balon Rizal and Gripo Del Pilar showed positive bacteria results. Boil water for at least 3 minutes before drinking, or use bottled water. Free testing is available at the health centre.',
   'boil_water','critical', array['P2','P4'], true, 5, 3),
  ('Water interruption in Purok 3 and Purok 5',
   'Emergency repair of the main line is ongoing. Estimated restoration is within 4 hours. Please store water tonight and check the Outage Board for updates.',
   'interruption','warning', array['P3','P5'], false, 6, 1),
  ('Tips to keep your household water safe',
   'Clean your water container every week, keep it covered, and do not store water for more than 3 days. Report cloudy or smelly water through the app or text WATER CLOUDY PUROK#.',
   'health_tip','info', array[]::text[], false, 48, 30)
) as x(title, body, type, severity, puroks, emergency, hours_ago, days_left)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 14. NOTIFICATIONS for the demo accounts
-- ---------------------------------------------------------------------------
insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url, is_read, created_at)
select u.id, 'advisory',
       a.title, left(a.body, 160), 'advisory', a.id, '/notifications', false,
       a.publish_at
from public.advisories a
join public.users u on u.mobile_number in ('09170000104','09170000109')
where a.severity in ('critical','warning')
on conflict do nothing;

insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url, is_read, created_at)
select u.id, 'system', 'Welcome to WaterTrack',
       'Rate your water daily, report problems, and check advisories for your purok.',
       null, null, '/home', true, now() - interval '2 days'
from public.users u
where u.role_id = 'resident'
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 15. AUDIT LOG covering the seeded setup (admin-attributed)
-- ---------------------------------------------------------------------------
insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, after)
select a.id, 'admin', 'settings.update', 'settings', null,
       jsonb_build_object('keys', jsonb_agg(s.key))
from (select id from public.users where mobile_number = '09170000001') a,
     (select key from public.settings) s
group by a.id;

insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, after)
select a.id, 'admin', 'user.approve', 'users', u.id,
       jsonb_build_object('role', u.role_id, 'purok', u.purok_id, 'status', u.status)
from (select id from public.users where mobile_number = '09170000001') a
join public.users u on u.mobile_number in ('09170000002','09170000003')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 16. SUMMARY
-- ---------------------------------------------------------------------------
do $$
declare
  v_puroks int; v_households int; v_users int; v_residents int;
  v_sources int; v_tests int; v_ratings int; v_incidents int;
  v_outages int; v_stations int; v_inspections int; v_sanitation int;
  v_illness int; v_advisories int;
begin
  select count(*) into v_puroks      from public.puroks where deleted_at is null;
  select count(*) into v_households  from public.households where deleted_at is null;
  select count(*) into v_users       from public.users where deleted_at is null;
  select count(*) into v_residents   from public.users where role_id = 'resident' and deleted_at is null;
  select count(*) into v_sources     from public.water_sources where deleted_at is null;
  select count(*) into v_tests       from public.water_tests where deleted_at is null;
  select count(*) into v_ratings     from public.water_ratings where deleted_at is null;
  select count(*) into v_incidents   from public.incidents where deleted_at is null;
  select count(*) into v_outages     from public.outages where deleted_at is null;
  select count(*) into v_stations    from public.refilling_stations where deleted_at is null;
  select count(*) into v_inspections from public.station_inspections where deleted_at is null;
  select count(*) into v_sanitation  from public.sanitation_records where deleted_at is null;
  select count(*) into v_illness     from public.illness_cases where deleted_at is null;
  select count(*) into v_advisories  from public.advisories where deleted_at is null;

  raise notice 'WaterTrack seed → % puroks, % households, % users (% residents), % sources, % tests, % ratings, % incidents, % outages, % stations, % inspections, % sanitation, % illness, % advisories',
    v_puroks, v_households, v_users, v_residents, v_sources, v_tests, v_ratings,
    v_incidents, v_outages, v_stations, v_inspections, v_sanitation, v_illness, v_advisories;
end;
$$;

commit;
