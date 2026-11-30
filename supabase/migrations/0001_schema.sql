-- =============================================================================
-- WaterTrack · 0001_schema.sql
-- Clean water & sanitation monitoring for barangays
--
-- 19 entities, every one with created_at / updated_at / deleted_at (soft delete),
-- except audit_logs which is append-only by design (see docs/03-security-rules).
--
-- Order matters: roles → puroks → households → users → sources → tests →
-- ratings → incidents → updates → outages → confirmations → stations →
-- inspections → sanitation → illness → advisories → notifications → audit →
-- settings.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------------
create type public.user_role          as enum ('resident', 'bhw', 'admin');
create type public.user_status        as enum ('pending', 'active', 'suspended');
create type public.app_language       as enum ('en', 'fil', 'ceb');

create type public.rating_level       as enum ('clear', 'cloudy', 'bad_taste_smell', 'no_supply');
create type public.rating_channel     as enum ('app', 'sms', 'admin');

create type public.source_type        as enum ('deep_well', 'communal_faucet', 'spring', 'refilling_station', 'water_tank');
create type public.source_status      as enum ('safe', 'caution', 'unsafe', 'unknown');
create type public.lab_result         as enum ('pass', 'fail', 'pending');
create type public.bacteria_result    as enum ('negative', 'positive', 'inconclusive');

create type public.incident_category  as enum ('leak', 'no_water', 'dirty_water', 'broken_pipe', 'contaminated_source', 'clogged_drainage', 'open_defecation', 'overflowing_septic', 'other');
create type public.incident_status    as enum ('submitted', 'verified', 'assigned', 'in_progress', 'resolved', 'closed', 'reopened');
create type public.urgency_level      as enum ('low', 'medium', 'high', 'critical');
create type public.incident_origin    as enum ('resident', 'auto_pulse', 'bhw', 'sms', 'admin');

create type public.outage_type        as enum ('scheduled', 'unscheduled');
create type public.outage_status      as enum ('upcoming', 'ongoing', 'restored', 'cancelled');
create type public.outage_choice      as enum ('water_back', 'still_no_water');

create type public.permit_status      as enum ('valid', 'expired', 'pending', 'none');
create type public.compliance_badge   as enum ('compliant', 'for_improvement', 'non_compliant');

create type public.toilet_type        as enum ('sanitary', 'shared', 'unsanitary', 'none', 'unknown');
create type public.septic_status      as enum ('ok', 'due_soon', 'overdue', 'unknown', 'none');

create type public.illness_type       as enum ('diarrhea', 'typhoid', 'cholera', 'skin_infection', 'hepatitis_a');
create type public.age_group          as enum ('under_5', '5_17', '18_59', '60_plus');
create type public.sex_at_birth       as enum ('female', 'male', 'unknown');

create type public.advisory_type      as enum ('boil_water', 'interruption', 'contamination', 'health_tip', 'emergency', 'general');
create type public.advisory_severity  as enum ('info', 'warning', 'critical');
create type public.notification_type  as enum ('incident_update', 'advisory', 'outage', 'test_result', 'assignment', 'system');

-- ---------------------------------------------------------------------------
-- 1. ROLES  (reference table; the JWT carries role_id, the DB re-checks it)
-- ---------------------------------------------------------------------------
create table public.roles (
  id            text primary key,
  label         text not null,
  description   text,
  capabilities  jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

insert into public.roles (id, label, description, capabilities) values
  ('resident', 'Resident',
   'Household member who rates daily water, reports problems and follows advisories.',
   '["pulse.rate","incident.create","incident.read.own","incident.confirm_resolution","source.read","outage.confirm","advisory.read","station.read","notification.read"]'),
  ('bhw', 'BHW / Inspector',
   'Barangay Health Worker who tests sources, inspects stations and surveys sanitation.',
   '["pulse.read.purok","test.create","source.read","source.update","station.inspect","sanitation.survey","illness.log","incident.read.assigned","incident.update.assigned","advisory.read","notification.read"]'),
  ('admin', 'Barangay Admin',
   'Manages users, incidents, advisories, thresholds and reports.',
   '["*"]');

-- ---------------------------------------------------------------------------
-- 2. PUROKS  (zone / sub-village)
-- ---------------------------------------------------------------------------
create table public.puroks (
  id               uuid primary key default gen_random_uuid(),
  code             text not null,
  name             text not null,
  barangay_name    text not null default 'Barangay San Isidro',
  description      text,
  centroid_lat     numeric(9,6) not null,
  centroid_lng     numeric(9,6) not null,
  boundary_geojson jsonb,
  household_target integer not null default 0 check (household_target >= 0),
  population       integer check (population is null or population >= 0),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz,
  constraint puroks_lat_chk check (centroid_lat between -90 and 90),
  constraint puroks_lng_chk check (centroid_lng between -180 and 180),
  constraint puroks_name_len check (char_length(btrim(name)) between 1 and 80)
);

create unique index puroks_code_uq on public.puroks (code) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 3. HOUSEHOLDS  (one daily rating per household; sanitation unit)
-- ---------------------------------------------------------------------------
create table public.households (
  id                     uuid primary key default gen_random_uuid(),
  code                   text not null,                 -- HH-P3-014
  purok_id               uuid not null references public.puroks(id) on delete restrict,
  address_line           text,
  head_name              text,                          -- optional, minimal PII
  member_count           smallint not null default 1 check (member_count between 1 and 40),
  gps_lat                numeric(9,6),
  gps_lng                numeric(9,6),
  toilet_type            public.toilet_type not null default 'unknown',
  septic_installed_on    date,
  last_desludge_on       date,
  desludge_interval_years smallint not null default 4 check (desludge_interval_years between 1 and 10),
  notes                  text,
  created_by             uuid,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  deleted_at             timestamptz,
  constraint households_lat_chk check (gps_lat is null or gps_lat between -90 and 90),
  constraint households_lng_chk check (gps_lng is null or gps_lng between -180 and 180)
);

create unique index households_code_uq on public.households (code) where deleted_at is null;
create index households_purok_idx on public.households (purok_id) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 4. USERS  (1:1 with auth.users; role-based access is enforced by RLS)
-- ---------------------------------------------------------------------------
create table public.users (
  id                 uuid primary key references auth.users(id) on delete cascade,
  role_id            text not null default 'resident' references public.roles(id) on update cascade,
  full_name          text not null,
  mobile_number      text,
  purok_id           uuid references public.puroks(id) on delete set null,
  household_id       uuid references public.households(id) on delete set null,
  address_line       text,
  avatar_path        text,
  language           public.app_language not null default 'en',
  status             public.user_status not null default 'pending',
  push_subscription  jsonb,
  privacy_consent_at timestamptz,
  terms_version      text,
  otp_verified_at    timestamptz,
  approved_by        uuid references public.users(id) on delete set null,
  approved_at        timestamptz,
  last_seen_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz,
  constraint users_name_len check (char_length(btrim(full_name)) between 2 and 120),
  constraint users_mobile_fmt check (
    mobile_number is null or mobile_number ~ '^(09|\+639)[0-9]{9}$'
  )
);

create unique index users_mobile_uq on public.users (mobile_number)
  where deleted_at is null and mobile_number is not null;
create index users_purok_idx on public.users (purok_id) where deleted_at is null;
create index users_role_idx on public.users (role_id) where deleted_at is null;
create index users_household_idx on public.users (household_id) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 5. WATER SOURCES  (QR-coded profile + computed status)
-- ---------------------------------------------------------------------------
create table public.water_sources (
  id               uuid primary key default gen_random_uuid(),
  code             text not null,                       -- WS-P3-01
  qr_token         text not null default replace(gen_random_uuid()::text, '-', ''),
  name             text not null,
  type             public.source_type not null,
  purok_id         uuid not null references public.puroks(id) on delete restrict,
  location_desc    text,
  gps_lat          numeric(9,6) not null,
  gps_lng          numeric(9,6) not null,
  operator_name    text,
  operator_contact text,
  photo_path       text,
  status           public.source_status not null default 'unknown',
  status_note      text,
  last_test_date   date,
  is_public        boolean not null default true,
  is_active        boolean not null default true,
  created_by       uuid references public.users(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz,
  constraint sources_lat_chk check (gps_lat between -90 and 90),
  constraint sources_lng_chk check (gps_lng between -180 and 180)
);

create unique index sources_code_uq on public.water_sources (code) where deleted_at is null;
create unique index sources_qr_uq on public.water_sources (qr_token);
create index sources_purok_idx on public.water_sources (purok_id) where deleted_at is null;
create index sources_status_idx on public.water_sources (status) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 6. WATER TESTS  (BHW lab log; drives the source status)
-- ---------------------------------------------------------------------------
create table public.water_tests (
  id              uuid primary key default gen_random_uuid(),
  source_id       uuid not null references public.water_sources(id) on delete cascade,
  purok_id        uuid references public.puroks(id) on delete set null,
  tested_by       uuid references public.users(id) on delete set null,
  tested_at       timestamptz not null default now(),
  ph              numeric(3,2),
  turbidity_ntu   numeric(6,2),
  chlorine_mg_l   numeric(4,2),
  temperature_c   numeric(4,1),
  h2s_result      public.lab_result,
  bacteria_result public.bacteria_result,
  status          public.source_status not null default 'unknown',
  failed_criteria text[] not null default '{}',
  remarks         text,
  photo_path      text,
  gps_lat         numeric(9,6),
  gps_lng         numeric(9,6),
  client_id       text,                                 -- offline idempotency key
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  constraint tests_ph_chk          check (ph is null or ph between 0 and 14),
  constraint tests_turbidity_chk   check (turbidity_ntu is null or turbidity_ntu >= 0),
  constraint tests_chlorine_chk    check (chlorine_mg_l is null or chlorine_mg_l >= 0)
);

create index tests_source_idx on public.water_tests (source_id, tested_at desc) where deleted_at is null;
create index tests_purok_idx on public.water_tests (purok_id, tested_at desc) where deleted_at is null;
create unique index tests_client_uq on public.water_tests (client_id) where client_id is not null;

-- ---------------------------------------------------------------------------
-- 7. WATER RATINGS  (Community Water Pulse — 1 per household per day)
-- ---------------------------------------------------------------------------
create table public.water_ratings (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id      uuid not null references public.users(id) on delete cascade,
  purok_id     uuid not null references public.puroks(id) on delete restrict,
  rating_date  date not null default ((now() at time zone 'Asia/Manila')::date),
  level        public.rating_level not null,
  note         text,
  photo_path   text,
  gps_lat      numeric(9,6),
  gps_lng      numeric(9,6),
  created_via  public.rating_channel not null default 'app',
  sms_raw      text,
  client_id    text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz,
  constraint ratings_note_len check (note is null or char_length(note) <= 280)
);

create unique index ratings_one_per_household_day
  on public.water_ratings (household_id, rating_date) where deleted_at is null;
create index ratings_purok_day_idx
  on public.water_ratings (purok_id, rating_date desc) where deleted_at is null;
create index ratings_cluster_idx
  on public.water_ratings (purok_id, level, created_at desc) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 8. INCIDENTS  (service requests, complaints, auto-detected probable incidents)
-- ---------------------------------------------------------------------------
create sequence public.incident_ticket_seq start 1001;

create table public.incidents (
  id                    uuid primary key default gen_random_uuid(),
  ticket_no             text not null,                  -- WT-2026-001001
  reporter_id           uuid references public.users(id) on delete set null,
  household_id          uuid references public.households(id) on delete set null,
  purok_id              uuid not null references public.puroks(id) on delete restrict,
  category              public.incident_category not null,
  description           text not null,
  photo_paths           text[] not null default '{}',
  gps_lat               numeric(9,6),
  gps_lng               numeric(9,6),
  urgency               public.urgency_level not null default 'medium',
  status                public.incident_status not null default 'submitted',
  origin                public.incident_origin not null default 'resident',
  is_probable           boolean not null default false,
  source_id             uuid references public.water_sources(id) on delete set null,
  assigned_to           uuid references public.users(id) on delete set null,
  assigned_at           timestamptz,
  verified_at           timestamptz,
  resolved_at           timestamptz,
  closed_at             timestamptz,
  resolution_note       text,
  resolution_photo_path text,
  reopen_count          smallint not null default 0,
  sla_hours             smallint,
  auto_key              text,                           -- dedupe key for auto_pulse
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  deleted_at            timestamptz,
  constraint incidents_desc_len check (char_length(btrim(description)) between 5 and 2000),
  constraint incidents_lat_chk check (gps_lat is null or gps_lat between -90 and 90),
  constraint incidents_lng_chk check (gps_lng is null or gps_lng between -180 and 180)
);

create unique index incidents_ticket_uq on public.incidents (ticket_no);
create unique index incidents_auto_key_uq on public.incidents (auto_key) where auto_key is not null;
create index incidents_status_idx on public.incidents (status, created_at desc) where deleted_at is null;
create index incidents_purok_idx on public.incidents (purok_id, created_at desc) where deleted_at is null;
create index incidents_reporter_idx on public.incidents (reporter_id, created_at desc) where deleted_at is null;
create index incidents_assigned_idx on public.incidents (assigned_to, status) where deleted_at is null;
create index incidents_category_idx on public.incidents (category) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 9. INCIDENT UPDATES  (timeline + state machine history)
-- ---------------------------------------------------------------------------
create table public.incident_updates (
  id          uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents(id) on delete cascade,
  actor_id    uuid references public.users(id) on delete set null,
  actor_role  text,
  from_status public.incident_status,
  to_status   public.incident_status,
  action      text not null default 'note',             -- created | status | assign | remark | proof | reopen | sms
  remark      text,
  photo_path  text,
  is_public   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index updates_incident_idx on public.incident_updates (incident_id, created_at);

-- ---------------------------------------------------------------------------
-- 10. OUTAGES  (water interruption board)
-- ---------------------------------------------------------------------------
create table public.outages (
  id                 uuid primary key default gen_random_uuid(),
  ref_no             text not null default ('OUT-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0')),
  type               public.outage_type not null default 'unscheduled',
  status             public.outage_status not null default 'upcoming',
  title              text not null,
  reason             text,
  affected_purok_ids uuid[] not null default '{}',
  affected_areas     text,
  starts_at          timestamptz not null default now(),
  eta_at             timestamptz,
  restored_at        timestamptz,
  eta_revisions      smallint not null default 0,
  created_by         uuid references public.users(id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz,
  constraint outages_eta_after_start check (eta_at is null or eta_at >= starts_at)
);

create index outages_status_idx on public.outages (status, starts_at desc) where deleted_at is null;
create index outages_purok_idx on public.outages using gin (affected_purok_ids);

-- ---------------------------------------------------------------------------
-- 11. OUTAGE CONFIRMATIONS  ("Water is back" / "Still no water")
-- ---------------------------------------------------------------------------
create table public.outage_confirmations (
  id           uuid primary key default gen_random_uuid(),
  outage_id    uuid not null references public.outages(id) on delete cascade,
  user_id      uuid not null references public.users(id) on delete cascade,
  household_id uuid references public.households(id) on delete set null,
  purok_id     uuid references public.puroks(id) on delete set null,
  choice       public.outage_choice not null,
  note         text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz,
  constraint outage_confirm_note_len check (note is null or char_length(note) <= 240)
);

create unique index outage_confirm_one_per_user
  on public.outage_confirmations (outage_id, user_id) where deleted_at is null;
create index outage_confirm_outage_idx on public.outage_confirmations (outage_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 12. REFILLING STATIONS  (transparency tracker)
-- ---------------------------------------------------------------------------
create table public.refilling_stations (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null,
  name               text not null,
  owner_name         text,
  contact_number     text,
  purok_id           uuid not null references public.puroks(id) on delete restrict,
  address_line       text,
  gps_lat            numeric(9,6),
  gps_lng            numeric(9,6),
  permit_no          text,
  permit_status      public.permit_status not null default 'pending',
  permit_expires_on  date,
  last_inspection_at timestamptz,
  checklist_score    integer check (checklist_score is null or checklist_score between 0 and 100),
  badge              public.compliance_badge not null default 'for_improvement',
  community_rating   numeric(2,1) not null default 0 check (community_rating between 0 and 5),
  rating_count       integer not null default 0 check (rating_count >= 0),
  source_id          uuid references public.water_sources(id) on delete set null,
  photo_path         text,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz
);

create unique index stations_code_uq on public.refilling_stations (code) where deleted_at is null;
create unique index stations_source_uq on public.refilling_stations (source_id) where source_id is not null;
create index stations_purok_idx on public.refilling_stations (purok_id) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 13. STATION INSPECTIONS  (digital checklist + evidence)
-- ---------------------------------------------------------------------------
create table public.station_inspections (
  id            uuid primary key default gen_random_uuid(),
  station_id    uuid not null references public.refilling_stations(id) on delete cascade,
  inspector_id  uuid references public.users(id) on delete set null,
  inspected_at  timestamptz not null default now(),
  checklist     jsonb not null default '[]'::jsonb,     -- [{key,label,weight,passed,photo_path}]
  score         integer check (score is null or score between 0 and 100),
  badge         public.compliance_badge not null default 'for_improvement',
  water_test_id uuid references public.water_tests(id) on delete set null,
  photo_paths   text[] not null default '{}',
  remarks       text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

create index inspections_station_idx on public.station_inspections (station_id, inspected_at desc) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 14. SANITATION RECORDS  (household survey per visit)
-- ---------------------------------------------------------------------------
create table public.sanitation_records (
  id                        uuid primary key default gen_random_uuid(),
  household_id              uuid not null references public.households(id) on delete cascade,
  purok_id                  uuid not null references public.puroks(id) on delete restrict,
  surveyed_by               uuid references public.users(id) on delete set null,
  survey_date               date not null default ((now() at time zone 'Asia/Manila')::date),
  toilet_type               public.toilet_type not null default 'unknown',
  toilet_shared             boolean not null default false,
  drainage_issue            boolean not null default false,
  open_defecation_observed  boolean not null default false,
  septic_status             public.septic_status not null default 'unknown',
  last_desludge_on          date,
  next_desludge_due         date,
  notes                     text,
  photo_path                text,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  deleted_at                timestamptz
);

create unique index sanitation_one_per_household_day
  on public.sanitation_records (household_id, survey_date) where deleted_at is null;
create index sanitation_purok_idx on public.sanitation_records (purok_id, survey_date desc) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 15. ILLNESS CASES  (aggregated, anonymised: purok + age band + sex + week)
--     No names, no addresses, no household ids. This is deliberate (RA 10173).
-- ---------------------------------------------------------------------------
create table public.illness_cases (
  id          uuid primary key default gen_random_uuid(),
  purok_id    uuid not null references public.puroks(id) on delete restrict,
  illness     public.illness_type not null,
  age_group   public.age_group not null,
  sex         public.sex_at_birth not null default 'unknown',
  onset_week  date not null default (date_trunc('week', (now() at time zone 'Asia/Manila')::date))::date,
  case_count  smallint not null default 1 check (case_count between 1 and 500),
  reported_by uuid references public.users(id) on delete set null,
  source      text not null default 'bhw' check (source in ('bhw', 'health_center', 'self_report')),
  is_confirmed boolean not null default false,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  constraint illness_week_monday check (date_trunc('week', onset_week)::date = onset_week),
  constraint illness_notes_len check (notes is null or char_length(notes) <= 280)
);

create index illness_purok_week_idx on public.illness_cases (purok_id, onset_week desc) where deleted_at is null;
create index illness_type_idx on public.illness_cases (illness, onset_week desc) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 16. ADVISORIES  (announcements, boil-water, emergency mode)
-- ---------------------------------------------------------------------------
create table public.advisories (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  body            text not null,
  type            public.advisory_type not null default 'general',
  severity        public.advisory_severity not null default 'info',
  purok_ids       uuid[] not null default '{}',          -- empty = whole barangay
  is_emergency    boolean not null default false,
  attachment_path text,
  publish_at      timestamptz not null default now(),
  expires_at      timestamptz,
  push_sent_at    timestamptz,
  sms_sent_at     timestamptz,
  created_by      uuid references public.users(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  constraint advisories_title_len check (char_length(btrim(title)) between 3 and 140),
  constraint advisories_body_len check (char_length(btrim(body)) between 5 and 4000)
);

create index advisories_publish_idx on public.advisories (publish_at desc) where deleted_at is null;
create index advisories_purok_idx on public.advisories using gin (purok_ids);

-- ---------------------------------------------------------------------------
-- 17. NOTIFICATIONS  (in-app notification centre; push/SMS fan-out tracked)
-- ---------------------------------------------------------------------------
create table public.notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.users(id) on delete cascade,
  type         public.notification_type not null default 'system',
  title        text not null,
  body         text,
  entity_type  text,                                     -- incident | advisory | outage | source
  entity_id    uuid,
  action_url   text,
  is_read      boolean not null default false,
  read_at      timestamptz,
  push_sent_at timestamptz,
  sms_sent_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create index notifications_user_idx on public.notifications (user_id, created_at desc) where deleted_at is null;
create index notifications_unread_idx on public.notifications (user_id) where is_read = false and deleted_at is null;

-- ---------------------------------------------------------------------------
-- 18. AUDIT LOGS  (append-only; no updated_at / deleted_at on purpose)
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.users(id) on delete set null,
  actor_role  text,
  action      text not null,                             -- incident.assign, user.approve …
  entity_type text not null,
  entity_id   uuid,
  before      jsonb,
  after       jsonb,
  ip          inet,
  user_agent  text,
  created_at  timestamptz not null default now()
);

create index audit_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);
create index audit_actor_idx on public.audit_logs (actor_id, created_at desc);
create index audit_created_idx on public.audit_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- 19. SETTINGS  (thresholds, barangay identity, feature switches)
-- ---------------------------------------------------------------------------
create table public.settings (
  key         text primary key,
  value       jsonb not null,
  category    text not null default 'general',
  label       text,
  description text,
  updated_by  uuid references public.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

-- ---------------------------------------------------------------------------
-- updated_at maintenance (all tables that carry the column)
-- ---------------------------------------------------------------------------
create or replace function public.fn_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare
  t text;
  tables text[] := array[
    'roles','puroks','households','users','water_sources','water_tests',
    'water_ratings','incidents','incident_updates','outages',
    'outage_confirmations','refilling_stations','station_inspections',
    'sanitation_records','illness_cases','advisories','notifications','settings'
  ];
begin
  foreach t in array tables loop
    execute format(
      'create trigger trg_touch_%1$s before update on public.%1$I
         for each row execute function public.fn_touch_updated_at()', t);
  end loop;
end;
$$;

commit;
