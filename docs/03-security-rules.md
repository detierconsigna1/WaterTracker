# WaterTrack — Security Rules (Module 1)

**Model: deny by default, two independent checks, minimal PII.**

1. The SPA route guard decides what to *show*. It is never the security boundary.
2. Postgres Row-Level Security decides what can be *read or written*. Every table
   has RLS enabled; no policy means no access.
3. A third layer guards the few writes that must be transactional (ticket state
   machine, daily rating, outage votes) — those go through `SECURITY DEFINER`
   functions that re-check the caller.

Verified by `npm run db:verify` — 94 assertions, including the negative ones
(resident cannot promote themselves, cannot delete audit rows, cannot file a
report in someone else's name, BHW cannot leave their purok).

---

## 1. Roles and capabilities

| Capability | Resident | BHW / Inspector | Barangay Admin |
| --- | :-: | :-: | :-: |
| Read own profile, edit language/push | ✅ | ✅ | ✅ |
| Rate water (own household, 1/day) | ✅ | – | – |
| Read heat map + own purok pulse | ✅ | ✅ | ✅ |
| Read sources, tests, stations, advisories, outages | ✅ | ✅ | ✅ |
| Submit incident | ✅ | ✅ | ✅ |
| Confirm resolution / reopen own ticket | ✅ | – | – |
| Confirm outage "water back" | ✅ | ✅ | ✅ |
| Log water test, update source | – | ✅ | ✅ |
| Inspect refilling station | – | ✅ | ✅ |
| Sanitation survey | – | own purok | ✅ |
| Log illness cases | – | own purok | ✅ |
| See illness cases / risk dashboard | – | own purok | ✅ |
| Verify / assign / resolve incidents | – | assigned only | ✅ |
| Read resident contact directory | – | own purok | ✅ |
| Manage users, puroks, thresholds, advisories | – | – | ✅ |
| Read audit log | – | – | ✅ |

`roles.capabilities` mirrors this list for UI rendering. The database is the
source of truth; the JSON is convenience.

---

## 2. RLS matrix

`using` = which existing rows are visible. `with check` = which new/updated rows
are allowed. `–` = no policy at all (so the operation is impossible through the
API).

| Table | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| `roles` | authenticated | admin | admin | admin |
| `puroks` | anon + authenticated | admin | admin | admin |
| `households` | admin · own household · BHW same purok | staff | admin · BHW same purok | admin |
| `users` | self · admin | admin | self (profile only, guarded) · admin | admin |
| `water_sources` | public if `is_public` · staff all | staff | staff | admin |
| `water_tests` | public | staff | admin | admin |
| `water_ratings` | own · BHW purok · admin | own household + own uid + `app`/`sms` | own, same day | admin |
| `incidents` | reporter · assignee · BHW purok · admin | `reporter_id = auth.uid()` + `status='submitted'` | admin | admin |
| `incident_updates` | visible with parent ticket (`is_public`) · staff all | staff who can see the ticket | – | – |
| `outages` | public | admin | admin | admin |
| `outage_confirmations` | own · admin | own uid | own | – |
| `refilling_stations` | public | admin | staff | admin |
| `station_inspections` | public | staff | staff | – |
| `sanitation_records` | own household · BHW purok · admin | staff | staff | – |
| `illness_cases` | admin · BHW own purok | admin · BHW own purok | admin · BHW own purok | – |
| `advisories` | published (`publish_at <= now()`) · admin all | admin | admin | admin |
| `notifications` | own | – (triggers only) | own (`is_read`) | – |
| `audit_logs` | admin | – (triggers only) | – | – |
| `settings` | anon + authenticated | admin | admin | admin |

### Why some writes have no policy at all

`incident_updates`, `notifications`, `audit_logs` and the ticket status column
are written exclusively by `SECURITY DEFINER` triggers/functions that run as the
table owner. A client cannot forge a timeline entry, mark another user's
notification read, or edit history. The only exception is `incidents`, where an
admin may correct a row directly.

### Helper predicates

| Function | Purpose |
| --- | --- |
| `fn_current_app_user()` | the caller's profile row |
| `fn_is_admin()` / `fn_is_bhw()` / `fn_is_staff()` | active-role checks (suspended users lose access instantly) |
| `fn_current_purok()` / `fn_current_household()` | scope for BHW and resident policies |
| `fn_can_see_incident(uuid)` | one predicate reused by `incident_updates`, storage and views |

They are `STABLE SECURITY DEFINER` with `set search_path = public, pg_temp` so a
policy can read `users` without triggering RLS recursion, and cannot be hijacked
by a shadowed `search_path`.

---

## 3. Guarded write paths (RPCs)

| RPC | Who | What it enforces |
| --- | --- | --- |
| `fn_submit_rating(level, note, photo, lat, lng, client_id)` | resident | active user, household + purok present, one per day (returns `RATED_TODAY` instead of throwing) |
| `fn_confirm_resolution(incident_id, still_broken, note)` | reporter | ticket must be `resolved`; reopens or closes; writes the timeline row with the resident's remark |
| `fn_transition_incident(incident_id, to, remark, photo, assignee)` | staff | full state-machine check; BHW only on tickets assigned to them; admin any |
| `fn_confirm_outage(outage_id, choice, note)` | resident/BHW | one vote per user per outage (upsert), then ETA recalculation |
| `fn_publish_advisory(...)` | admin | inserts the advisory + fan-out notifications atomically |
| `fn_ingest_sms(from, body)` | **service_role only** | parses `WATER …` / `REPORT …`, resolves the sender by phone, **ignores the texted purok when the sender is registered** |

The SMS function is revoked from `anon`/`authenticated`: only the webhook (service
role) may call it. Otherwise anyone could forge ratings by crafting an HTTP call
with someone else's number.

### The remark bridge

`fn_transition_incident` and `fn_confirm_resolution` set a transaction-local
`watertrack.change_note`, which the `AFTER UPDATE` trigger consumes to write a
human-readable timeline entry. That keeps the timeline complete without letting
the client author rows directly.

---

## 4. Storage rules (`0004_storage.sql`)

| Bucket | Public read | Write | Path convention |
| --- | :-: | --- | --- |
| `source-photos` | ✅ | authenticated owner | `{source_id}/{file}` |
| `station-photos` | ✅ | authenticated owner | `{station_id}/{file}` |
| `inspection-photos` | ✅ | authenticated owner | `{inspection_id}/{file}` |
| `advisory-attachments` | ✅ | authenticated owner | `{advisory_id}/{file}` |
| `incident-photos` | – | authenticated owner **who can see the ticket** | `{incident_id}/{file}` |
| `avatars` | – | authenticated owner | `{user_id}/{file}` |

- Size limits 1–5 MB enforced at the bucket, images only (JPEG/PNG/WebP).
- Private buckets are served with short-lived signed URLs; the `incident-photos`
  select policy parses the first folder and calls `fn_can_see_incident()`, so a
  resident cannot enumerate someone else's evidence even with a guessed path.
- Deleting objects is admin-only. Rows are soft-deleted, storage cleanup happens
  in a scheduled job so a deleted photo can still be audited for a window.

---

## 5. Privacy (RA 10173 — Data Privacy Act of 2012)

### Data inventory

| Data | Where | Lawful basis | Exposure |
| --- | --- | --- | --- |
| Full name, mobile number, address line | `users` | consent at registration (`privacy_consent_at`, `terms_version`) | self, admin, BHW (own purok, via filtered view) |
| Household head name | `households` | legitimate interest (field visits) | admin, BHW own purok |
| GPS of a report / household | `incidents`, `households` | consent, needed for response | staff only; public map shows purok centroid only |
| Photos | Storage | consent | incident photos: ticket participants only |
| Health cases | `illness_cases` | public health function, **anonymised** | admin + BHW own purok |
| Audit trail | `audit_logs` | accountability | admin |
| Push subscription | `users.push_subscription` | consent | self |

### Minimisation by construction

- `illness_cases` has **no column** for a name, address, birthday, household or
  case id — only purok, age band, sex, week and a count. Re-identification from
  this table alone is not possible; small counts can still be sensitive, which is
  why it is staff-only.
- The heat map is counts per purok. It never exposes which household rated what.
- The BHW resident directory is the *only* staff channel to resident contacts and
  is filtered by `purok_id = fn_current_purok()`.
- Audit diffs redact `mobile_number` and `push_subscription` before storage.

### Retention (policy; automate with scheduled jobs in live mode)

| Data | Retention |
| --- | --- |
| Ratings | 24 months, then aggregated and purged |
| Incidents + photos | 3 years (or per LGU records schedule) |
| Illness cases | 5 years, aggregated after 12 months |
| Notifications | 90 days |
| Audit logs | 5 years, immutable |
| Soft-deleted rows | purge 30 days after `deleted_at` |

---

## 6. Threat model — what we tested

| Attack | Mitigation | Test |
| --- | --- | --- |
| Resident reads another household's ratings | RLS `user_id = auth.uid()`; heat map is aggregate-only | ✅ sees own 14 rows, never others |
| Resident files a report in someone else's name | `reporter_id = auth.uid()` in `with check` | ✅ RLS violation |
| Resident promotes themselves to admin | `trg_guard_user_self_update` | ✅ `NOT_ALLOWED` |
| Resident reads health data | staff-only RLS + role filter inside `v_purok_risk` | ✅ 0 rows |
| BHW reads another purok's incidents / residents | purok-scoped policies | ✅ P3 BHW sees 4 incidents, 3 residents |
| Forged ticket history (status skipped) | FSM trigger rejects illegal edges | ✅ `submitted → resolved` / `→ reopened` rejected |
| Client marks unsafe water as safe | status computed server-side from thresholds | ✅ threshold change flips result immediately |
| Duplicate ratings from a script | partial unique index + `ON CONFLICT` | ✅ duplicate key |
| Spam "probable incident" from one household | `count(distinct household_id)` + `auto_key` window index | ✅ 3 distinct households required, one ticket per window |
| Forged SMS rating for another number | `fn_ingest_sms` restricted to service role, sender resolved by phone | ✅ unknown sender rejected |
| Delete the audit trail | no DELETE policy | ✅ delete affects 0 rows |
| Photo path guessing | folder-scoped storage policy using `fn_can_see_incident()` | policy-level |

---

## 7. Production hardening checklist

Before go-live (live-mode checklist):

- [ ] Enable **phone OTP** in Supabase Auth with an SMS provider (Semaphore /
      Movider / Twilio). Demo mode uses the fixed code `123456` and says so on screen.
- [ ] Require admin approval for BHW accounts (`users.status = 'pending'` until
      approved) and send the approval notification.
- [ ] Set `JWT expiry` to 1 hour and refresh tokens; enable rate limits on
      `fn_submit_rating` and auth endpoints.
- [ ] Put the SMS webhook behind a shared secret + provider signature check.
- [ ] Add `pg_cron` jobs: `fn_refresh_outage_statuses()`, purge soft-deleted rows,
      notification retention, nightly `v_purok_risk` snapshot.
- [ ] Enable Supabase **PITR** and daily backups; test a restore.
- [ ] Add a privacy notice screen and export/delete-my-data request flow.
- [ ] Run the Supabase security & performance advisors; confirm no table is
      RLS-disabled and no `security definer` function is executable by `anon`
      except the two public reads.
- [ ] Serve the SPA over HTTPS with HSTS; CSP that allows OSM tiles only.
- [ ] Rotate the service-role key; it must never appear in the client bundle
      (`VITE_*` values are public by definition).

---

## 8. Verification

```bash
npm run db:verify
```

```
1. Seed volume             ✓ 5 puroks, 25 households, 10 sources, 20 reports
2. Threshold evaluation    ✓ pH / turbidity / chlorine / H2S / bacteria / empty
3. Auto status             ✓ safe, caution, unsafe and unknown propagation
4. Community pulse         ✓ heat map + probable incident + 1/day guard
5. State machine           ✓ illegal edges rejected, reopen + timeline + notify
6. Outages                 ✓ auto-restore and 3rd vote ETA bump
7. Stations/sanitation     ✓ weighted score, badges, scorecard
8. Row-level security      ✓ 13 positive and negative checks
9. SMS fallback            ✓ parse, dedupe, unknown sender, bad keyword
10. Audit trail            ✓ writes recorded, PII redacted, undeletable
```

Implementation: `scripts/db-verify.mjs` runs the real migrations and seed in
PGlite (Postgres 16 compiled to WASM) with a minimal `auth`/`storage` stub. It is
the same SQL that ships to Supabase — no test doubles for the logic.
