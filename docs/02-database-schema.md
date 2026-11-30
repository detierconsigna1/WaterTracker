# WaterTrack — Database Schema (Module 1)

Postgres 15+ (Supabase). One migration set, 19 entities, every row soft-deletable
except the append-only audit log. Verified against real Postgres: **94/94 checks
pass** (`npm run db:verify`).

---

## 1. Conventions

| Rule | Detail |
| --- | --- |
| Primary keys | `uuid default gen_random_uuid()` for domain rows; `bigint identity` for `audit_logs`; `text` natural key for `roles` and `settings` |
| Foreign keys | Always declared; `on delete restrict` for geography (a purok cannot vanish under a report), `cascade` for owned children (tests, timeline), `set null` for actors (a deleted user keeps the history) |
| Timestamps | `created_at` / `updated_at` on all 19 tables; `updated_at` maintained by `trg_touch_*` triggers |
| Soft delete | `deleted_at timestamptz` on all tables except `audit_logs`; partial unique indexes carry `where deleted_at is null` so a deleted row frees its natural key |
| Geography | `numeric(9,6)` lat/lng (≈11 cm precision); never exposed above purok level in aggregates |
| Naming | snake_case columns, plural tables, enums singular (`source_status`) |
| Money / units | pH `numeric(3,2)`, turbidity NTU `numeric(6,2)`, chlorine mg/L `numeric(4,2)` |
| Asia/Manila | all "today"/"this week" logic uses `fn_ph_today()` and `at time zone 'Asia/Manila'`, so a 1 a.m. report still belongs to the right day |

---

## 2. Relationship map

```mermaid
erDiagram
  roles ||--o{ users : "role_id"
  puroks ||--o{ households : "purok_id"
  puroks ||--o{ users : "purok_id"
  puroks ||--o{ water_sources : "purok_id"
  puroks ||--o{ incidents : "purok_id"
  puroks ||--o{ refilling_stations : "purok_id"
  puroks ||--o{ sanitation_records : "purok_id"
  puroks ||--o{ illness_cases : "purok_id"
  puroks ||--o{ water_ratings : "denormalised"

  households ||--o{ users : "household_id"
  households ||--o{ water_ratings : "household_id"
  households ||--o{ incidents : "household_id"
  households ||--o{ sanitation_records : "household_id"
  households ||--o{ outage_confirmations : "household_id"

  water_sources ||--o{ water_tests : "source_id"
  water_sources ||--o{ incidents : "source_id (nullable)"
  water_sources ||--o| refilling_stations : "source_id"

  users ||--o{ incidents : "reporter_id"
  users ||--o{ incidents : "assigned_to"
  incidents ||--o{ incident_updates : "incident_id"
  incidents ||--o{ notifications : "entity_id (polymorphic)"

  outages ||--o{ outage_confirmations : "outage_id"
  refilling_stations ||--o{ station_inspections : "station_id"
  advisories ||--o{ notifications : "entity_id (polymorphic)"

  auth_users ||--|| users : "id (1:1 with auth.users)"
```

---

## 3. Tables

### 3.1 `roles`
Reference data for the three roles and their capability strings (mirrors what the
client shows/hides). Seeded, not user-editable.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | `resident` \| `bhw` \| `admin` |
| `label`, `description` | text | UI copy |
| `capabilities` | jsonb | `["incident.create", …]`, `["*"]` for admin |
| timestamps | | `created_at`, `updated_at`, `deleted_at` |

### 3.2 `puroks`
Zone/sub-village. The unit of aggregation for the heat map, sanitation scorecard
and health correlation.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `code` | text | `P1`…`P5`, unique among live rows |
| `name` | text | `Purok 3 – Bonifacio` |
| `centroid_lat/lng` | numeric(9,6) | map centre + heat-map point |
| `boundary_geojson` | jsonb | optional polygon for choropleth |
| `household_target`, `population`, `sort_order` | int | dashboard denominators |

Index: `puroks_code_uq (code) where deleted_at is null`.

### 3.3 `households`
The rating unit ("one rating per household per day") and the sanitation unit.
Deliberately holds very little personal data: an optional head name (used only
for BHW field visits) and an address line.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `code` | text | `HH-P3-01`, unique among live rows |
| `purok_id` | uuid FK → puroks | restrict |
| `address_line`, `head_name` | text | nullable |
| `member_count` | smallint | 1–40 |
| `gps_lat/lng` | numeric(9,6) | optional |
| `toilet_type` | toilet_type | mirrored from the latest survey |
| `septic_installed_on`, `last_desludge_on` | date | |
| `desludge_interval_years` | smallint | default 4, configurable per household |

### 3.4 `users`
1:1 with `auth.users` (cascade delete). Created by the `trg_auth_user_created`
trigger on signup as `resident` + `pending`, promoted by an admin.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK/FK → auth.users | |
| `role_id` | text FK → roles | default `resident` |
| `full_name` | text | 2–120 chars |
| `mobile_number` | text | `^(09\|\+639)\d{9}$`, unique among live rows |
| `purok_id`, `household_id` | uuid FK | nullable until onboarding |
| `language` | app_language | `en`/`fil`/`ceb` |
| `status` | user_status | `pending` → `active` (OTP + admin approval for staff) |
| `push_subscription` | jsonb | Web Push subscription |
| `privacy_consent_at`, `terms_version` | | RA 10173 consent evidence |
| `otp_verified_at`, `approved_by`, `approved_at` | | |
| `deleted_at` | | soft delete keeps the audit trail valid |

Trigger `trg_guard_user_self_update` blocks a non-admin from changing `role_id`,
`status`, `purok_id`, `household_id` or `approved_by` — even though RLS already
limits them to their own row.

### 3.5 `water_sources`
QR-coded sources. `qr_token` is the only thing printed in the QR payload
(`WT1:<token>`), so a code cannot be guessed by iterating 1..n.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `code` | text | `WS-P3-01` |
| `qr_token` | text | 32 hex chars, unique |
| `name`, `type`, `location_desc`, `gps_lat/lng` | | |
| `purok_id` | uuid FK | restrict |
| `operator_name`, `operator_contact` | text | owner/operator |
| `status` | source_status | **derived** from the latest test by trigger |
| `status_note` | text | e.g. `Failed: ph, bacteria` |
| `last_test_date` | date | denormalised for list rendering |
| `is_public`, `is_active` | boolean | visibility switches |

### 3.6 `water_tests`
Immutable-ish log of BHW measurements. `status` and `failed_criteria` are
computed **before** insert by `fn_test_before_write()` using the configured
thresholds, and copied onto the source afterwards.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `source_id` | uuid FK | cascade |
| `purok_id` | uuid FK | filled from the source when omitted |
| `tested_by` | uuid FK → users | |
| `tested_at` | timestamptz | defaults to now |
| `ph` | numeric(3,2) | 0–14 |
| `turbidity_ntu` | numeric(6,2) | ≥ 0 |
| `chlorine_mg_l` | numeric(4,2) | ≥ 0 |
| `temperature_c` | numeric(4,1) | |
| `h2s_result` | lab_result | pass / fail / pending |
| `bacteria_result` | bacteria_result | negative / positive / inconclusive |
| `status` | source_status | computed |
| `failed_criteria` | text[] | `{ph,bacteria}` |
| `client_id` | text | offline idempotency key, unique when set |

Index: `tests_source_idx (source_id, tested_at desc)`.

### 3.7 `water_ratings`
Community Water Pulse. The one-per-day rule is a **partial unique index**, so it
holds even if two devices submit at the same time.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `household_id` | uuid FK | cascade |
| `user_id` | uuid FK | cascade |
| `purok_id` | uuid FK | denormalised for fast aggregation |
| `rating_date` | date | defaults to Asia/Manila today |
| `level` | rating_level | clear / cloudy / bad_taste_smell / no_supply |
| `note`, `photo_path` | | optional |
| `created_via` | rating_channel | app / sms / admin |
| `sms_raw` | text | audit of the text message |
| `client_id` | text | offline idempotency |

Indexes: `ratings_one_per_household_day (household_id, rating_date) where deleted_at is null`, `ratings_cluster_idx (purok_id, level, created_at desc)` for the 6-hour window query.

### 3.8 `incidents`
One row per report, including auto-detected probable incidents.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `ticket_no` | text | `WT-2026-001001`, generated from `incident_ticket_seq` |
| `reporter_id`, `household_id` | uuid FK | nullable for auto/SMS |
| `purok_id` | uuid FK | restrict |
| `category` | incident_category | 9 values |
| `description` | text | 5–2000 chars |
| `photo_paths` | text[] | compressed uploads |
| `gps_lat/lng` | numeric(9,6) | captured at submit |
| `urgency` | urgency_level | drives `sla_hours` |
| `status` | incident_status | state machine, see §5 |
| `origin` | incident_origin | resident / auto_pulse / bhw / sms / admin |
| `is_probable` | boolean | true for pulse clusters |
| `source_id` | uuid FK | when the report names a source |
| `assigned_to`, `assigned_at`, `verified_at`, `resolved_at`, `closed_at` | | milestones, written by trigger |
| `resolution_note`, `resolution_photo_path` | | proof of resolution |
| `reopen_count` | smallint | incremented on reopen |
| `sla_hours` | smallint | critical 6 / high 24 / medium 48 / low 72 |
| `auto_key` | text | `purok:category:window` unique partial index → one auto incident per window |

Indexes: status+date, purok+date, reporter, assignee, category.

### 3.9 `incident_updates`
The timeline. Written by triggers (status changes, creation) and by staff
remarks/proof. `is_public` hides internal notes from residents.

`id`, `incident_id` (cascade), `actor_id`, `actor_role` (snapshot), `from_status`,
`to_status`, `action` (created/status/assign/remark/proof/reopen/resolved),
`remark`, `photo_path`, timestamps.

### 3.10 `outages`
`ref_no`, `type` (scheduled/unscheduled), `status` (upcoming/ongoing/restored/
cancelled), `title`, `reason`, `affected_purok_ids uuid[]` (GIN indexed),
`affected_areas`, `starts_at`, `eta_at`, `restored_at`, `eta_revisions`.

### 3.11 `outage_confirmations`
One confirmation per user per outage (partial unique). `choice` is
`water_back` / `still_no_water`; `household_id` and `purok_id` are snapshots so
reports stay correct if a resident moves.

### 3.12 `refilling_stations`
Directory entry linked optionally to a `water_source` (so the QR/test log and the
station badge share one record). Holds permit status/expiry, last inspection,
checklist score, badge, community rating and count. `display_badge` is computed in
`v_station_directory` (expired permit ⇒ non-compliant regardless of score).

### 3.13 `station_inspections`
`checklist jsonb` of `{key,label,weight,passed,photo_path}`; the weighted score
and badge are computed by `fn_inspection_before_write()` (compliant ≥ 90,
for-improvement ≥ 75), then copied to the station.

### 3.14 `sanitation_records`
One survey per household per day (partial unique). Captures toilet type/sharing,
drainage issue, open defecation observed, septic status, last desludging and
`next_desludge_due` (computed from the household interval, default 4 years).

### 3.15 `illness_cases`
**No identifiers by design.** purok + illness + age band + sex + onset week +
`case_count` + reporter + source + confirmation flag. There is no column that
could hold a name, address, household or birthday — so a leak of this table
cannot identify a patient.

### 3.16 `advisories`
Title/body, type, severity, `purok_ids[]` (empty = whole barangay), emergency
flag, attachment, publish/expiry window, push/SMS timestamps. Residents can only
read rows whose `publish_at <= now()`.

### 3.17 `notifications`
Per-user inbox. `type`, title, body, polymorphic `entity_type` + `entity_id`,
`action_url`, read state, push/SMS timestamps. Written by SECURITY DEFINER
triggers/functions; users may only mark their own as read.

### 3.18 `audit_logs`
Append-only: `bigint identity` PK, actor + role snapshot, `action`
(`incidents.update`), `entity_type`, `entity_id`, `before`/`after` jsonb, IP, user
agent, `created_at`. No `updated_at`, no `deleted_at`, **no UPDATE or DELETE
policy** — the API can only read (admin) it.

Triggers attached to `users`, `incidents`, `water_sources`, `water_tests`,
`advisories`, `settings`, `households`, `refilling_stations`,
`sanitation_records`. Mobile numbers and push subscriptions are stripped from the
diff.

### 3.19 `settings`
Key/value jsonb with `category`, `label`, `description`. Seeded keys:

| Key | Default | Used by |
| --- | --- | --- |
| `barangay.name` / `.city` / `.center` / `.sms_number` | San Isidro, Los Baños, … | UI, reports, SMS instructions |
| `thresholds.ph_min` / `.ph_max` | 6.5 / 8.5 | `fn_evaluate_test` |
| `thresholds.turbidity_max_ntu` | 5 | caution at >5, unsafe at >10 |
| `thresholds.chlorine_min_mg_l` / `.max` | 0.2 / 1.5 | caution outside range |
| `pulse.cluster_window_hours` / `.cluster_threshold` | 6 / 3 | auto probable incident |
| `sanitation.desludge_interval_years` | 5 | desludging due date |
| `stations.compliant_min` / `.improvement_min` | 90 / 75 | badge thresholds |
| `incidents.sla_hours` | `{low:72, medium:48, high:24, critical:6}` | SLA display |
| `tests.due_days` / `inspections.due_days` | 30 / 30 | source-test and station-inspection due badges |
| `incidents.auto_resolve_days` | 7 | auto-close resolved tickets |
| `outage.eta_bump_confirmations` | 3 | extend an outage ETA after repeated “still no water” |
| `advisories.sms_fallback` | true | SMS-fallback switch in Admin → Settings |
| `notifications.sms_number` | `0917 000 0000` | hotline shown by SMS fallback cards |
| `privacy.retention_days` | 365 | retention control in Admin → Settings |

---

## 4. Enums

| Enum | Values |
| --- | --- |
| `user_role` | resident, bhw, admin |
| `user_status` | pending, active, suspended |
| `app_language` | en, fil, ceb |
| `rating_level` | clear, cloudy, bad_taste_smell, no_supply |
| `rating_channel` | app, sms, admin |
| `source_type` | deep_well, communal_faucet, spring, refilling_station, water_tank |
| `source_status` | safe, caution, unsafe, unknown |
| `lab_result` | pass, fail, pending |
| `bacteria_result` | negative, positive, inconclusive |
| `incident_category` | leak, no_water, dirty_water, broken_pipe, contaminated_source, clogged_drainage, open_defecation, overflowing_septic, other |
| `incident_status` | submitted, verified, assigned, in_progress, resolved, closed, reopened |
| `urgency_level` | low, medium, high, critical |
| `incident_origin` | resident, auto_pulse, bhw, sms, admin |
| `outage_type` / `outage_status` / `outage_choice` | scheduled, unscheduled / upcoming, ongoing, restored, cancelled / water_back, still_no_water |
| `permit_status` / `compliance_badge` | valid, expired, pending, none / compliant, for_improvement, non_compliant |
| `toilet_type` / `septic_status` | sanitary, shared, unsanitary, none, unknown / ok, due_soon, overdue, unknown, none |
| `illness_type` / `age_group` / `sex_at_birth` | diarrhea, typhoid, cholera, skin_infection, hepatitis_a / under_5, 5_17, 18_59, 60_plus / female, male, unknown |
| `advisory_type` / `advisory_severity` | boil_water, interruption, contamination, health_tip, emergency, general / info, warning, critical |
| `notification_type` | incident_update, advisory, outage, test_result, assignment, system |

---

## 5. Derived state (nothing important is typed by hand)

| Behaviour | Implemented by |
| --- | --- |
| Test → Safe/Caution/Unsafe | `fn_evaluate_test()` + `trg_test_before_write` |
| Source status + last test date + purok notification | `fn_test_after_write()` |
| Probable incident (3 households / 6 h) | `fn_rating_cluster()` + `auto_key` unique index |
| Ticket number + SLA | `fn_incident_before_insert()` |
| Legal status transitions + milestones + timeline + notification | `fn_incident_before_update()`, `fn_incident_transition_allowed()`, `fn_incident_after_status()` |
| Outage auto-restore / ETA extension | `fn_recalc_outage()` (≥3 and ≥60 % “water back” ⇒ restored; every 2 extra “still no water” ⇒ +2 h, max 8 revisions) |
| Inspection score + badge | `fn_inspection_before_write()` |
| Septic status + next desludging | `fn_sanitation_before_write()` |
| Audit diff | `fn_audit_change()` |
| Day boundary | `fn_ph_today()` |

### State machine

```
submitted ──► verified ──► assigned ──► in_progress ──► resolved ──► closed
    │            │            │              │              │           │
    │            │            └──────────────┴──────────────┘           │
    │            └──────────────────────────────────────────────────────┤
    └───────────────────────────────────────────────────────────────────┤
                                                                        ▼
                                                                   reopened
```
Allowed edges are exactly the matrix in `fn_incident_transition_allowed()`.
`resolved → reopened` and `closed → reopened` are the resident's "still not
fixed" path; everything else moves forward.

---

## 6. Aggregate views (no PII)

| View | Contents | Who |
| --- | --- | --- |
| `v_purok_pulse_today` | today's counts per purok + heat (`good`/`caution`/`problem`/`nodata`) | public |
| `v_purok_rating_trend` | 30-day daily counts per purok | public |
| `v_sanitation_scorecard` | toilet coverage %, drainage issues, open defecation sites, desludging overdue, resolved vs pending | authenticated |
| `v_station_directory` | station + purok + computed `display_badge` + permit days left | public |
| `v_incident_sla` | monthly totals, resolved, avg resolution/close hours by purok + category | staff |
| `v_dashboard_kpis` | active incidents, pending reports, unsafe sources, ratings today, avg resolution, active advisories, non-compliant stations, illness 4w | staff |
| `v_purok_risk` | illness 4w × complaints 4w × unsafe tests 30d × today's heat → 0-100 risk + level | staff (role-filtered inside the view) |
| `v_staff_resident_directory` | resident contacts, filtered by admin / BHW's own purok | staff |

Views run with owner rights (RLS bypassed) so aggregation actually works; they
expose counts, never household ids, names, phones or GPS. The two staff views add
an internal `fn_is_admin() / fn_is_bhw()` filter, so an anonymous caller gets
zero rows.

---

## 7. Seed data (`supabase/seed/seed.sql`)

| Entity | Count | Notes |
| --- | --- | --- |
| Puroks | 5 | Mabini, Rizal, Bonifacio, Del Pilar, Malinis (flood-prone) |
| Households | 25 | 5 per purok |
| Accounts | 19 | 1 admin, 5 BHWs (one per purok), 13 residents — password `WaterTrack123!` |
| Water sources | 10 | 3 safe, 2 caution, 3 unsafe, 1 never tested, 1 refilling station |
| Water tests | 12 | recent + historical, one source untested on purpose |
| Ratings | ~80 | 13 days of history + today's Pulse for all 5 puroks |
| Incidents | **20** | 19 manual (all statuses/categories) + 1 auto-detected from 3 cloudy Purok 4 ratings |
| Outages | 3 | ongoing (P3+P5), scheduled (P2), restored (P1) with 3 “water back” votes |
| Refilling stations | 5 | 2 compliant, 1 for-improvement, 2 non-compliant (expired/no permit) |
| Inspections | 5 | weighted checklists, scores 25–100 |
| Sanitation surveys | 25 | one per household, varied desludging due dates |
| Illness cases | 12 | P5 and P2 elevated (diarrhea, skin infection, hepatitis A…) |
| Advisories | 3 | critical boil-water for P2+P4, interruption for P3+P5, health tip |

Demo logins: `admin@watertrack.ph`, `bhw1..5@watertrack.ph`,
`resident1..13@watertrack.ph` — password `WaterTrack123!`. Phone OTP is simulated
in demo mode (`123456`), and the SMS parser can be exercised with
`WATER CLOUDY PUROK3` / `REPORT LEAK PUROK1 may tagas sa tubo`.

---

## 8. Applying it

```bash
# Supabase CLI (recommended)
supabase db reset          # runs 0001→0004 then seed.sql

# or against an existing database
psql "$DATABASE_URL" -f supabase/migrations/0001_schema.sql
psql "$DATABASE_URL" -f supabase/migrations/0002_rls.sql
psql "$DATABASE_URL" -f supabase/migrations/0003_functions.sql
psql "$DATABASE_URL" -f supabase/migrations/0004_storage.sql
psql "$DATABASE_URL" -f supabase/seed/seed.sql
```

The seed creates demo `auth.users` rows with pgcrypto. If your project does not
expose pgcrypto, the block prints a notice and skips them; create the accounts
through the Admin API instead and re-run the profile `UPDATE` section.

**Verify:** `npm run db:verify` (PGlite — no Docker needed) runs the migrations,
the seed and 94 assertions covering thresholds, status propagation, clustering,
the ticket state machine, outage ETA, inspection scoring, RLS visibility, the
SMS parser and the audit trail.
