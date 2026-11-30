#!/usr/bin/env node
/**
 * WaterTrack · db-verify.mjs
 *
 * Runs the real migrations + seed against Postgres compiled to WebAssembly
 * (PGlite) and asserts the important behaviours: thresholds, auto status,
 * heat-map classification, ticket state machine, RLS row visibility, role
 * privacy filters and the SMS parser.
 *
 *   npm run db:verify
 *
 * No Docker, no Supabase CLI, no network required.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(root, p), 'utf8');

let db;
try {
  const { pgcrypto } = await import('@electric-sql/pglite/contrib/pgcrypto');
  db = new PGlite({ extensions: { pgcrypto } });
} catch {
  db = new PGlite();
}

// ---------------------------------------------------------------------------
// Minimal Supabase environment (auth + storage) for a vanilla Postgres
// ---------------------------------------------------------------------------
const STUB = `
create schema if not exists auth;

create table if not exists auth.users (
  instance_id uuid,
  id uuid primary key,
  aud text,
  role text,
  email text,
  encrypted_password text,
  email_confirmed_at timestamptz,
  phone text,
  phone_confirmed_at timestamptz,
  raw_app_meta_data jsonb,
  raw_user_meta_data jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists auth.identities (
  id uuid primary key default gen_random_uuid(),
  provider_id text,
  user_id uuid references auth.users(id) on delete cascade,
  identity_data jsonb,
  provider text,
  last_sign_in_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (provider_id, provider)
);

create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end $$;

create schema if not exists storage;

create table if not exists storage.buckets (
  id text primary key, name text, public boolean,
  file_size_limit bigint, allowed_mime_types text[]
);

create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text, name text, owner uuid, metadata jsonb
);

create or replace function storage.foldername(name text) returns text[]
language sql immutable as $$ select string_to_array(name, '/') $$;

create extension if not exists pgcrypto;
`;

// ---------------------------------------------------------------------------
// Tiny assertion harness
// ---------------------------------------------------------------------------
let passed = 0;
const failures = [];

function ok(condition, label, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  \x1b[32m✓\x1b[0m ${label}`);
  } else {
    failures.push(label);
    console.log(`  \x1b[31m✗ ${label}\x1b[0m${detail ? `\n      ${detail}` : ''}`);
  }
}

function eq(actual, expected, label) {
  ok(
    JSON.stringify(actual) === JSON.stringify(expected),
    label,
    `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

async function throwsWith(fn, needle, label) {
  try {
    await fn();
    ok(false, label, 'expected an error, but the statement succeeded');
  } catch (err) {
    const msg = String(err?.message ?? err);
    ok(msg.toLowerCase().includes(needle.toLowerCase()), label, msg);
  }
}

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const scalar = async (sql, params) => Object.values(await one(sql, params))[0];

async function actAs(uuid, role = 'authenticated') {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  if (role) await db.exec(`set role ${role};`);
  if (uuid) await db.exec(`select set_config('request.jwt.claim.sub', '${uuid}', false);`);
}

async function asSystem() {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
console.log('\n\x1b[1mWaterTrack · database verification\x1b[0m\n');

await db.exec(STUB);
console.log('  stub: auth + storage + roles ready\n');

const files = [
  'supabase/migrations/0001_schema.sql',
  'supabase/migrations/0002_rls.sql',
  'supabase/migrations/0003_functions.sql',
  'supabase/migrations/0004_storage.sql',
];

for (const file of files) {
  const started = Date.now();
  await db.exec(read(file));
  console.log(`  ran ${file} (${Date.now() - started} ms)`);
}

const seedStarted = Date.now();
await db.exec(read('supabase/seed/seed.sql'));
console.log(`  ran supabase/seed/seed.sql (${Date.now() - seedStarted} ms)\n`);

// ---------------------------------------------------------------------------
console.log('\x1b[1m1. Seed volume\x1b[0m');
// ---------------------------------------------------------------------------
const counts = await one(`
  select
    (select count(*) from public.puroks)::int              as puroks,
    (select count(*) from public.households)::int          as households,
    (select count(*) from public.users)::int               as users,
    (select count(*) from public.users where role_id = 'resident')::int as residents,
    (select count(*) from public.water_sources)::int       as sources,
    (select count(*) from public.water_tests)::int         as tests,
    (select count(*) from public.incidents)::int           as incidents,
    (select count(*) from public.outages)::int             as outages,
    (select count(*) from public.refilling_stations)::int  as stations,
    (select count(*) from public.station_inspections)::int as inspections,
    (select count(*) from public.sanitation_records)::int  as sanitation,
    (select count(*) from public.illness_cases)::int       as illness,
    (select count(*) from public.advisories)::int          as advisories,
    (select count(*) from public.water_ratings)::int       as ratings
`);

eq(counts.puroks, 5, '5 puroks');
eq(counts.sources, 10, '10 water sources');
eq(counts.households, 25, '25 households');
eq(counts.users, 19, '19 demo accounts (1 admin, 5 BHWs, 13 residents)');
eq(counts.residents, 13, '13 residents');
eq(counts.incidents, 20, '20 incidents (19 manual + 1 auto-detected)');
eq(counts.outages, 3, '3 outages');
eq(counts.stations, 5, '5 refilling stations');
eq(counts.inspections, 5, '5 station inspections');
eq(counts.sanitation, 25, '25 sanitation surveys');
eq(counts.illness, 12, '12 anonymised illness records');
eq(counts.advisories, 3, '3 advisories');

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m2. Threshold evaluation (configurable)\x1b[0m');
// ---------------------------------------------------------------------------
const evalStatus = async (ph, turb, chl, h2s, bac) =>
  (await one(`select public.fn_evaluate_test($1,$2,$3,$4,$5) as v`,
    [ph, turb, chl, h2s, bac])).v;

const safe = await evalStatus(7.2, 1.2, 0.5, 'pass', 'negative');
eq(safe.status, 'safe', 'pH 7.2, 1.2 NTU, 0.5 mg/L, H2S pass, bacteria negative → safe');

const acidic = await evalStatus(5.8, 1.0, 0.5, 'pass', 'negative');
eq(acidic.status, 'unsafe', 'pH 5.8 → unsafe');
ok(acidic.failed.includes('ph'), 'failed criteria records "ph"');

const turbid = await evalStatus(7.0, 7.0, 0.5, 'pass', 'negative');
eq(turbid.status, 'caution', 'turbidity 7 NTU (> 5, < 10) → caution');

const veryTurbid = await evalStatus(7.0, 12.5, 0.5, 'pass', 'negative');
eq(veryTurbid.status, 'unsafe', 'turbidity 12.5 NTU (> 2x max) → unsafe');

const lowChlorine = await evalStatus(7.0, 1.0, 0.05, 'pass', 'negative');
eq(lowChlorine.status, 'caution', 'chlorine 0.05 mg/L → caution');

const h2sFail = await evalStatus(7.0, 1.0, 0.5, 'fail', 'negative');
eq(h2sFail.status, 'unsafe', 'H2S fail → unsafe');

const bacteria = await evalStatus(7.0, 1.0, 0.5, 'pass', 'positive');
eq(bacteria.status, 'unsafe', 'bacteria positive → unsafe');

const empty = await evalStatus(null, null, null, null, null);
eq(empty.status, 'unknown', 'no measurements → unknown (never "safe")');

// Admin changes a threshold → evaluation follows immediately.
await asSystem();
await db.exec(`update public.settings set value = '7.5'::jsonb where key = 'thresholds.ph_min'`);
const stricter = await evalStatus(7.0, 1.0, 0.5, 'pass', 'negative');
eq(stricter.status, 'unsafe', 'raising ph_min to 7.5 makes pH 7.0 unsafe');
await db.exec(`update public.settings set value = '6.5'::jsonb where key = 'thresholds.ph_min'`);

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m3. Auto status on sources\x1b[0m');
// ---------------------------------------------------------------------------
const statuses = Object.fromEntries(
  (await db.query(`select code, status from public.water_sources order by code`)).rows.map(
    (r) => [r.code, r.status],
  ),
);
eq(statuses['WS-P1-01'], 'safe', 'WS-P1-01 deep well → safe');
eq(statuses['WS-P1-02'], 'caution', 'WS-P1-02 faucet → caution');
eq(statuses['WS-P2-01'], 'unsafe', 'WS-P2-01 well with H2S + bacteria → unsafe');
eq(statuses['WS-P5-01'], 'unsafe', 'WS-P5-01 flood-affected spring → unsafe');
eq(statuses['WS-P5-02'], 'unknown', 'WS-P5-02 never tested → unknown');

const lastTest = await scalar(
  `select last_test_date from public.water_sources where code = 'WS-P1-01'`,
);
ok(lastTest !== null, 'last_test_date denormalised onto the source');

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m4. Community pulse + heat map\x1b[0m');
// ---------------------------------------------------------------------------
const pulse = Object.fromEntries(
  (await db.query(`select code, heat, total_ratings from public.v_purok_pulse_today order by code`)).rows.map(
    (r) => [r.code, r],
  ),
);
eq(pulse['P1'].heat, 'good', 'P1 (3 clear) → good');
eq(pulse['P2'].heat, 'caution', 'P2 (1 clear, 1 cloudy) → caution');
eq(pulse['P4'].heat, 'problem', 'P4 (3 cloudy) → problem');
eq(pulse['P5'].heat, 'problem', 'P5 (2 no supply) → problem');

const auto = await one(
  `select ticket_no, origin, is_probable, urgency, purok_id,
          (select code from public.puroks p where p.id = i.purok_id) as purok
   from public.incidents i where origin = 'auto_pulse'`,
);
ok(!!auto, '3 cloudy ratings in one purok auto-created a probable incident');
eq(auto?.is_probable, true, 'probable incident flagged is_probable');
eq(auto?.purok, 'P4', 'probable incident landed in Purok 4');

const clusterNotifs = await scalar(
  `select count(*)::int from public.notifications
   where entity_id = (select id from public.incidents where origin = 'auto_pulse')`,
);
ok(clusterNotifs >= 2, `admin + purok BHW notified of the probable incident (${clusterNotifs} notifications)`);

const ratingGuard = await throwsWith(
  () => db.exec(`insert into public.water_ratings (household_id, user_id, purok_id, level)
                 select h.id, u.id, h.purok_id, 'clear'
                 from public.households h join public.users u on u.household_id = h.id
                 where h.code = 'HH-P1-01' limit 1`),
  'duplicate key',
  'one rating per household per day is enforced',
);

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m5. Incident state machine\x1b[0m');
// ---------------------------------------------------------------------------
const subject = await one(`
  select i.id, i.ticket_no, i.reporter_id
  from public.incidents i
  where i.status = 'resolved' and i.purok_id = (select id from public.puroks where code = 'P1')
  limit 1
`);

const submittedTicket = await one(
  `select id, ticket_no, status from public.incidents where status = 'submitted' order by created_at limit 1`,
);

await throwsWith(
  () => db.exec(`update public.incidents set status = 'resolved' where id = '${submittedTicket.id}'`),
  'invalid_transition',
  'submitted → resolved is rejected by the FSM',
);

await throwsWith(
  () => db.exec(`update public.incidents set status = 'reopened' where id = '${submittedTicket.id}'`),
  'invalid_transition',
  'submitted → reopened is rejected by the FSM',
);

// Resident confirms "still not fixed" → reopened, timeline + notification written.
await actAs(subject.reporter_id);
const reopen = await one(`select public.fn_confirm_resolution($1, true, 'Wala pa ring tubig.') as r`, [subject.id]);
eq(reopen.r.status, 'reopened', 'resident "still not fixed" reopens the ticket');
eq(
  await scalar(`select status from public.incidents where id = $1`, [subject.id]),
  'reopened',
  'ticket persisted as reopened',
);
eq(
  await scalar(`select reopen_count from public.incidents where id = $1`, [subject.id]),
  1,
  'reopen_count incremented',
);
const reopenUpdate = await one(`
  select action, from_status, to_status, remark
  from public.incident_updates where incident_id = $1
  order by created_at desc limit 1
`, [subject.id]);
eq(reopenUpdate.action, 'reopen', 'timeline records the reopen');
eq(reopenUpdate.remark, 'Wala pa ring tubig.', 'resident remark stored on the timeline');

// Admin assigns and resolves another ticket through the RPC.
await asSystem();
const adminId = await scalar(`select id from public.users where mobile_number = '09170000001'`);
const bhwId = await scalar(`select id from public.users where mobile_number = '09170000004'`);
await actAs(adminId);
const res = await one(`select public.fn_transition_incident($1,'assigned','Assigned to BHW Nestor.',null,$2) as r`,
  [submittedTicket.id, bhwId]);
eq(res.r.status, 'assigned', 'admin assigns a submitted ticket');
const notif = await scalar(
  `select count(*)::int from public.notifications where entity_id = $1 and type = 'incident_update'`,
  [submittedTicket.id],
);
ok(notif >= 1, 'status change notifies the resident');

await throwsWith(
  () => db.exec(`select public.fn_transition_incident('${submittedTicket.id}','verified',null,null,null)`),
  'invalid_transition',
  'assigned → verified is rejected (no going backwards)',
);

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m6. Outages\x1b[0m');
// ---------------------------------------------------------------------------
await asSystem();
const ongoing = await one(`select id, eta_at, status from public.outages where ref_no = 'OUT-2026-0001'`);
const restored = await one(`select id, status, restored_at from public.outages where ref_no = 'OUT-2026-0003'`);
eq(restored.status, 'restored', 'outage with 3 “water back” confirmations is restored');
ok(restored.restored_at !== null, 'restored_at stamped');

await asSystem();
const irene = await scalar(`select id from public.users where mobile_number = '09170000111'`);
await actAs(irene);   // already confirmed in the seed → upsert, count stays at 2
const etaBefore = (await one(`select eta_at, eta_revisions from public.outages where id = $1`, [ongoing.id]));
await one(`select public.fn_confirm_outage($1,'still_no_water','Wala pa rin po.') as r`, [ongoing.id]);
const stillTwo = await one(`select eta_revisions from public.outages where id = $1`, [ongoing.id]);
eq(stillTwo.eta_revisions, etaBefore.eta_revisions, 'ETA unchanged below the 3-confirmation threshold');

await asSystem();
const jose = await scalar(`select id from public.users where mobile_number = '09170000112'`);
await actAs(jose);    // 3rd distinct household → ETA pushed
await one(`select public.fn_confirm_outage($1,'still_no_water',null) as r`, [ongoing.id]);
const bumped = await one(`select eta_revisions, eta_at from public.outages where id = $1`, [ongoing.id]);
eq(bumped.eta_revisions, etaBefore.eta_revisions + 1, '3rd “still no water” pushes the ETA by 2 hours');

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m7. Stations, sanitation, risk\x1b[0m');
// ---------------------------------------------------------------------------
await asSystem();
const station = await one(`select display_badge, checklist_score from public.v_station_directory where code = 'RS-04'`);
eq(station.display_badge, 'non_compliant', 'RS-04 (no permit, failing checklist) → non-compliant');
eq(station.checklist_score, 25, 'checklist score computed from weights (25/100)');

const compliant = await one(`select display_badge, checklist_score from public.v_station_directory where code = 'RS-01'`);
eq(compliant.checklist_score, 100, 'perfect checklist → 100');
eq(compliant.display_badge, 'compliant', 'score ≥ 90 → compliant badge');

const scorecard = await one(`select * from public.v_sanitation_scorecard where code = 'P3'`);
ok(scorecard.toilet_coverage_pct !== null && Number(scorecard.toilet_coverage_pct) <= 100,
  `P3 toilet coverage computed (${scorecard.toilet_coverage_pct}%)`);
eq(scorecard.households, 5, 'P3 scorecard counts 5 households');

// The risk view is staff-gated, so read it as the admin.
await actAs(adminId);
const risk = await one(`select * from public.v_purok_risk where code = 'P5'`);
ok(risk && risk.risk_score > 0, `P5 risk score computed (${risk?.risk_score}, ${risk?.risk_level})`);
ok(risk?.risk_level !== 'low', 'P5 with high illness + unsafe tests is not low risk');
await asSystem();

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m8. Row-level security\x1b[0m');
// ---------------------------------------------------------------------------
const residentId = await scalar(`select id from public.users where mobile_number = '09170000101'`);

await actAs(residentId);
const ownUsers = await db.query(`select id, full_name, mobile_number from public.users`);
eq(ownUsers.rows.length, 1, 'resident sees only their own user row');
const ownIncidents = await scalar(`select count(*)::int from public.incidents`);
ok(ownIncidents >= 1 && ownIncidents < 20, `resident sees only their own ${ownIncidents} incident(s), not all 20`);
const visibleRatings = await scalar(`select count(*)::int from public.water_ratings`);
ok(visibleRatings > 0 && visibleRatings <= 20, `resident sees own household ratings (${visibleRatings})`);
eq(await scalar(`select count(*)::int from public.illness_cases`), 0, 'resident sees zero illness cases');
eq(await scalar(`select count(*)::int from public.v_purok_risk`), 0, 'risk view returns zero rows for a resident');
eq(await scalar(`select count(*)::int from public.v_staff_resident_directory`), 0,
  'resident cannot open the staff resident directory');
eq(await scalar(`select count(*)::int from public.audit_logs`), 0, 'resident sees zero audit logs');
ok(await scalar(`select count(*)::int from public.advisories`) >= 1, 'resident can read published advisories');
ok(await scalar(`select count(*)::int from public.water_sources`) === 10, 'resident can read all 10 public sources');

await throwsWith(
  () => db.exec(`insert into public.incidents (reporter_id, purok_id, category, description, urgency)
                 values ('${adminId}', (select id from public.puroks where code = 'P1'),
                         'leak', 'Spoofed report on behalf of someone else', 'low')`),
  'row-level security',
  'resident cannot file a report in another userʼs name',
);

await throwsWith(
  () => db.exec(`update public.users set role_id = 'admin' where id = '${residentId}'`),
  'not_allowed',
  'resident cannot promote themselves to admin',
);

await actAs(residentId);
const heatmap = await db.query(`select code, heat from public.v_purok_pulse_today`);
ok(heatmap.rows.length === 5, 'heat map aggregates remain visible to residents (no PII, counts only)');

// BHW scope
await asSystem();
const bhwId2 = await scalar(`select id from public.users where mobile_number = '09170000002'`);
await actAs(bhwId2);
const bhwIncidents = await scalar(`select count(*)::int from public.incidents`);
eq(bhwIncidents, 4, 'BHW sees only the 4 incidents in their purok');
const bhwDirectory = await db.query(`select full_name, purok_id from public.v_staff_resident_directory`);
eq(bhwDirectory.rows.length, 3, 'BHW directory limited to 3 residents of their purok');
eq(await scalar(`select count(*)::int from public.illness_cases`), 1, 'BHW sees own-purok illness cases only');
eq(await scalar(`select count(*)::int from public.users`), 1, 'BHW cannot read the raw users table beyond self');

// Admin scope
await actAs(adminId);
eq(await scalar(`select count(*)::int from public.users`), 19, 'admin sees all 19 users');
eq(await scalar(`select count(*)::int from public.incidents`), 20, 'admin sees all incidents');
eq(await scalar(`select count(*)::int from public.v_purok_risk`), 5, 'admin sees all 5 risk rows');
ok(await scalar(`select count(*)::int from public.audit_logs`) > 0, 'admin can read the audit trail');
eq(await scalar(`select count(*)::int from public.v_staff_resident_directory`), 13,
  'admin sees all 13 residents in the directory');

// Append-only audit: RLS silently filters every row, so a delete affects none.
const auditBefore = await scalar(`select count(*)::int from public.audit_logs`);
await db.exec(`delete from public.audit_logs`);
const auditAfter = await scalar(`select count(*)::int from public.audit_logs`);
eq(auditAfter, auditBefore, 'audit rows cannot be deleted through the API (no DELETE policy)');

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m9. SMS fallback parser\x1b[0m');
// ---------------------------------------------------------------------------
await asSystem();

const unknownSender = await one(`select public.fn_ingest_sms('09990000000','WATER CLOUDY PUROK3') as r`);
eq(unknownSender.r.error, 'UNKNOWN_SENDER', 'unknown number is rejected with a helpful code');

const duplicate = await one(`select public.fn_ingest_sms('09170000104','WATER CLOUDY PUROK2') as r`);
eq(duplicate.r.error, 'RATED_TODAY', 'SMS rating respects the one-per-household-per-day rule');

const smsReport = await one(`select public.fn_ingest_sms('09170000102','REPORT LEAK PUROK1 May tumutulong tubo sa Mabini') as r`);
eq(smsReport.r.ok, true, 'REPORT text creates an incident');
eq(smsReport.r.kind, 'incident', 'parsed as an incident');
const smsIncident = await one(`select category, origin, ticket_no, purok_id,
  (select code from public.puroks p where p.id = i.purok_id) as purok
  from public.incidents i where id = $1`, [smsReport.r.id]);
eq(smsIncident.category, 'leak', 'REPORT LEAK parsed to category "leak"');
eq(smsIncident.origin, 'sms', 'origin recorded as sms');
eq(smsIncident.purok, 'P1', 'purok parsed from PUROK1');
ok(/^WT-\d{4}-\d{6}$/.test(smsIncident.ticket_no), `ticket number generated (${smsIncident.ticket_no})`);

const badLevel = await one(`select public.fn_ingest_sms('09170000102','WATER PURPLE PUROK1') as r`);
eq(badLevel.r.error, 'UNKNOWN_LEVEL', 'invalid rating word returns UNKNOWN_LEVEL with instructions');

// ---------------------------------------------------------------------------
console.log('\n\x1b[1m10. Audit trail\x1b[0m');
// ---------------------------------------------------------------------------
await asSystem();
const auditActions = (await db.query(
  `select distinct action from public.audit_logs order by action`,
)).rows.map((r) => r.action);
ok(auditActions.includes('incidents.insert'), 'incident inserts are audited');
ok(auditActions.includes('settings.update'), 'settings changes are audited');
ok(auditActions.includes('incidents.update'), 'incident updates are audited');

const auditUser = await one(
  `select before, after from public.audit_logs where entity_type = 'users' and after is not null limit 1`,
);
ok(auditUser && !('mobile_number' in (auditUser.after ?? {})),
  'audit diff redacts the mobile number (PII)');

// ---------------------------------------------------------------------------
// Result
// ---------------------------------------------------------------------------
console.log('');
if (failures.length) {
  console.log(`\x1b[31m${failures.length} check(s) failed, ${passed} passed.\x1b[0m`);
  console.log(failures.map((f) => ` - ${f}`).join('\n'));
  await db.close();
  process.exit(1);
}

console.log(`\x1b[32mAll ${passed} checks passed.\x1b[0m\n`);
await db.close();
