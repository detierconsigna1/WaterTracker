#!/usr/bin/env node
/**
 * WaterTrack · seed-auth.mjs
 *
 * Creates the demo accounts through the Supabase Admin API. Use this when the
 * SQL seed skipped `auth.users` (no pgcrypto) or when you prefer not to touch the
 * auth schema directly.
 *
 *   SUPABASE_URL=https://xxxx.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=eyJ... \
 *   node scripts/seed-auth.mjs
 *
 * The service-role key is server-side only — never put it in .env.local, because
 * VITE_* variables are shipped to the browser.
 *
 * After this script runs, apply the profile block from supabase/seed/seed.sql
 * (roles, purok and household assignments).
 */

const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_PASSWORD ?? 'WaterTrack123!';

if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const PEOPLE = [
  ['admin@watertrack.ph', 'Maria Santos', '09170000001'],
  ['bhw1@watertrack.ph', 'Jomar Reyes', '09170000002'],
  ['bhw2@watertrack.ph', 'Liza Cruz', '09170000003'],
  ['bhw3@watertrack.ph', 'Nestor Pascual', '09170000004'],
  ['bhw4@watertrack.ph', 'Grace Villamor', '09170000005'],
  ['bhw5@watertrack.ph', 'Ramil Torres', '09170000006'],
  ['resident1@watertrack.ph', 'Ana dela Cruz', '09170000101'],
  ['resident2@watertrack.ph', 'Pedro Ramos', '09170000102'],
  ['resident3@watertrack.ph', 'Rosa Lim', '09170000103'],
  ['resident4@watertrack.ph', 'Ben Torres', '09170000104'],
  ['resident5@watertrack.ph', 'Carla Mendoza', '09170000105'],
  ['resident6@watertrack.ph', 'Dario Bautista', '09170000106'],
  ['resident7@watertrack.ph', 'Elena Garcia', '09170000107'],
  ['resident8@watertrack.ph', 'Fred Aquino', '09170000108'],
  ['resident9@watertrack.ph', 'Gina Villanueva', '09170000109'],
  ['resident10@watertrack.ph', 'Henry Ocampo', '09170000110'],
  ['resident11@watertrack.ph', 'Karla Reyes', '09170000113'],
  ['resident12@watertrack.ph', 'Irene Salazar', '09170000111'],
  ['resident13@watertrack.ph', 'Jose Dizon', '09170000112'],
];

const results = [];

for (const [email, fullName, mobile] of PEOPLE) {
  const res = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, mobile_number: mobile, language: 'en' },
    }),
  });

  if (res.ok) {
    results.push(`  created  ${email}`);
  } else {
    const body = await res.text();
    const exists = res.status === 422 || /already/i.test(body);
    results.push(`  ${exists ? 'exists  ' : 'FAILED  '} ${email}${exists ? '' : ` → ${res.status} ${body}`}`);
  }
}

console.log(results.join('\n'));
console.log(`\nPassword for every demo account: ${password}`);
console.log('Now apply the profile UPDATE block from supabase/seed/seed.sql.');
