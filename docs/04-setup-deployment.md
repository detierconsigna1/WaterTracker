# WaterTrack — Setup & Deployment

This guide covers the demo build, environment configuration, quality gates,
static hosting, PWA installation, Supabase live-mode preparation, SMS gateway
notes and the privacy/operations checklist.

---

## 1. Two data modes

| Mode | Value | What runs | When to use |
| --- | --- | --- | --- |
| **Demo** | `VITE_DATA_MODE=demo` (default) | IndexedDB adapter with deterministic seed data, offline outbox, demo OTP | Local review, demos, UI QA, offline testing |
| **Live** | `VITE_DATA_MODE=supabase` | `SupabaseAdapter` contract + Supabase project | Production, once the PostgREST transport is implemented |

> **Important:** the live transport is currently a scaffold. The SQL schema,
> RLS, functions, storage policies and seed are complete and verified, but the
> `SupabaseAdapter` throws a clear “Live Supabase mode is not wired yet” error
> until its repository transport is implemented. Demo mode is the working path
> in this build. See [§8](#8-supabase-live-mode-preparation).

---

## 2. Prerequisites

- **Node.js 18+** (20 LTS recommended) and npm 9+.
- A modern browser. Android Chrome is the primary target; desktop Chrome/Edge
  is used for the admin console.
- Optional: Supabase CLI, Docker, or a Supabase account for live-mode work.
- No Docker or network is required for `npm run db:verify`.

---

## 3. Demo mode — quick start

```bash
npm install
npm run dev
# open the printed URL, usually http://localhost:5173
```

No `.env` file is needed. On first load the app creates the `watertrack`
IndexedDB database and seeds it. If the seed version changes, the next load
replaces the demo rows automatically.

### Demo accounts

Password for every account: **`WaterTrack123!`**
Demo OTP: **`123456`**

| Account | Role | Notes |
| --- | --- | --- |
| `admin@watertrack.ph` | Barangay Admin | Maria Santos; full console |
| `bhw1..5@watertrack.ph` | BHW / Inspector | One per purok, P1–P5 |
| `bhw6@watertrack.ph` | BHW (pending) | Liza Mercado, P2; test the admin approval flow |
| `resident1..13@watertrack.ph` | Resident | Households across all five puroks |
| `resident14@watertrack.ph` / `resident15@watertrack.ph` | Resident | P1 households with no rating today; use them to demonstrate the 3-in-6h probable-incident trigger |

The login screen also has one-tap demo buttons for Admin, BHW and Resident.

### Reset the demo

Sign in, open **Profile → Reset demo data**, confirm, and the app:

1. clears every IndexedDB row and the offline outbox,
2. deletes the stored seed version and demo credentials,
3. rebuilds the deterministic dataset at the current `SEED_VERSION`,
4. signs you out at `/login`.

Close other WaterTrack tabs before resetting; an open tab can block the
IndexedDB upgrade. The demo reset is intentionally destructive.

---

## 4. Environment variables

Copy `.env.example` to `.env.local` only if you need to override a default.
Vite exposes every `VITE_*` value to the browser, so **never put a service-role
key or SMS provider secret in a `VITE_*` variable**.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_DATA_MODE` | `demo` | `demo` = IndexedDB, `supabase` = live adapter |
| `VITE_SUPABASE_URL` | empty | Supabase project URL (live mode only) |
| `VITE_SUPABASE_ANON_KEY` | empty | Supabase anon/publishable key (live mode only) |
| `VITE_BARANGAY_NAME` | `Barangay San Isidro` | Name in headers, reports and settings |
| `VITE_BARANGAY_CITY` | `Los Baños, Laguna` | Municipality shown in the UI |
| `VITE_BARANGAY_SMS_NUMBER` | `0917 000 0000` | Fallback SMS hotline |
| `VITE_BARANGAY_LAT` | `14.1691` | Map centre latitude |
| `VITE_BARANGAY_LNG` | `121.2411` | Map centre longitude |
| `VITE_DEMO_OTP` | `123456` | OTP shown in demo mode |

Example `.env.local`:

```dotenv
VITE_DATA_MODE=demo
VITE_BARANGAY_NAME=Barangay San Isidro
VITE_BARANGAY_CITY=Los Baños, Laguna
VITE_BARANGAY_SMS_NUMBER=0917 123 4567
```

Restart the dev server after changing env values.

---

## 5. Quality gates

Run these before packaging or deploying:

```bash
npm run typecheck      # tsc --noEmit
npm run build          # typecheck + production bundle in dist/
npm run db:verify      # PGlite migrations + seed + 94 assertions
```

`npm run build` also produces the PWA manifest and service worker. The build is
expected to finish with 2,937 modules and 24 precache entries; route-level
chunks keep Leaflet, Recharts and jsPDF out of the first screen.

Optional manual smoke test:

1. Sign in as a resident and submit a water rating and an incident report.
2. Sign in as a BHW, log a source test and inspect a station.
3. Sign in as the admin, triage an incident, post an outage and open Reports.
4. Toggle the browser offline, submit a report, confirm the `Offline · n` chip,
   reconnect and watch the queue drain on `/sync`.
5. Open `/resident/notifications`, mark items read/unread and follow an action.
6. Switch language between English, Filipino and Cebuano; toggle dark mode.
7. Open Admin → Settings, change a threshold and the SMS hotline, save, and
   confirm the new hotline appears in an SMS fallback card.

---

## 6. Production build & static hosting

```bash
npm run build
npm run preview        # local check of dist/
```

Deploy the contents of `dist/` to any static host:

- Netlify: build command `npm run build`, publish directory `dist`.
- Vercel: framework preset Vite, output directory `dist`.
- Firebase Hosting: `firebase deploy` after pointing `public` to `dist`.
- GitHub Pages: publish `dist`, but see the subpath note below.

### Required host settings

1. **SPA fallback** — every unknown path must return `index.html` so deep links
   such as `/admin/reports` and `/resident/reports/:id` work on refresh.
   - Netlify: `/* /index.html 200`
   - Vercel: rewrite all paths to `/index.html`
   - Nginx: `try_files $uri $uri/ /index.html;`
2. **HTTPS** — required for service workers, PWA install, clipboard access and
   geolocation. `localhost` is the only insecure exception.
3. **Cache headers** — long-lived immutable caching for hashed `assets/*`;
   `no-cache` for `index.html`, `manifest.webmanifest` and the service worker.
4. **Root path** — the manifest uses `start_url: "/"` and `scope: "/"`. If you
   must host under a subpath, update `vite.config.ts` (`base`) and the router
   basename together, then rebuild.
5. **MIME types** — serve `.webmanifest` as `application/manifest+json` and
   `.js` as `text/javascript`.

### PWA install

On Android Chrome, open the site and choose **Install app** (or **Add to Home
screen**). On desktop Chrome/Edge use the install icon in the address bar. After
the first visit the shell and assets are precached; OSM tiles are cached
cache-first for 30 days. The service worker uses `autoUpdate`, so a new deploy
is picked up on the next load.

The app is intentionally mobile-first, but the admin console is responsive and
works on a desktop browser. Test the installed PWA at 360 px width and with
slow 3G throttling before rollout.

---

## 7. Supabase project preparation

These steps prepare the database and storage. They do **not** finish live-mode
wiring by themselves — see §8.

### 7.1 Create the project

1. Create a Supabase project and note the project URL and anon key.
2. Keep the service-role key server-side only.
3. Add the values to `.env.local`:

```dotenv
VITE_DATA_MODE=supabase
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### 7.2 Apply migrations

With the Supabase CLI:

```bash
supabase link --project-ref YOUR-PROJECT-REF
supabase db push
```

Or paste the files into the SQL editor in this order:

1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_rls.sql`
3. `supabase/migrations/0003_functions.sql`
4. `supabase/migrations/0004_storage.sql`

The migrations create 19 tables, enums, indexes, RLS policies, guarded RPCs,
views, audit triggers, storage buckets and policies. Do not disable RLS to make
the demo work.

### 7.3 Seed the barangay data

Run `supabase/seed/seed.sql` after the migrations. It creates the five puroks,
households, sources, reports, outages, stations, sanitation records, illness
records and demo profiles.

The SQL seed also attempts to create the demo `auth.users` rows. If your project
does not allow direct `auth` inserts, use the Admin API script instead:

```bash
SUPABASE_URL=https://YOUR-PROJECT.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY \
node scripts/seed-auth.mjs
```

Then apply the profile/role block from `supabase/seed/seed.sql` so each auth user
gets the correct `profiles` row, purok and household. The script creates the same
demo password (`WaterTrack123!`) for every account.

### 7.4 Verify locally

```bash
npm run db:verify
```

This runs the real migrations and seed against PGlite and asserts 94 behaviours:
thresholds, auto status, heat-map classification, ticket state machine, RLS row
visibility, role privacy filters and the SMS parser. It does not call a remote
Supabase project.

---

## 8. Supabase live-mode preparation

The repository contract is already adapter-agnostic. To finish live mode, the
`SupabaseAdapter` in `src/data/adapters/supabase.ts` needs a PostgREST transport
with these behaviours:

| Method | Live implementation |
| --- | --- |
| `list` | `select` with filters, sort and limit; map snake_case columns to camelCase entities |
| `get` | `select` by primary key; respect soft-delete |
| `insert` | `insert` with the caller's JWT; return the row |
| `update` | `update` by id; rely on RLS for authorization |
| `softDelete` | `update deleted_at` |
| `count` | `select count` or a head request |
| `listOutbox` | IndexedDB outbox read (same local queue) |
| `flushOutbox` | replay each item through the live methods; mark synced/failed with attempts |
| `resetDemo` | no-op remotely |

Also wire these deployment concerns:

- **Auth**: replace the demo credential store with Supabase Auth OTP; map
  `auth.uid()` to the `profiles` row and role.
- **Storage**: upload compressed photos to the private buckets created by
  `0004_storage.sql`; request short-lived signed URLs for display.
- **Realtime**: subscribe to tickets, advisories and outage changes if you want
  live updates without a refresh.
- **Edge Functions**: move pulse clustering, nightly aggregation, push fan-out
  and SMS delivery server-side. Client-side logic remains the fast demo path,
  not the security boundary.
- **Conflict policy**: mutable fields are last-write-wins; ticket status and
  assignment should be server-authoritative.

Until that transport exists, `VITE_DATA_MODE=supabase` deliberately fails with a
clear configuration error rather than showing empty screens or pretending to
save data.

---

## 9. Notifications, push and SMS fallback

### In-app notifications

In-app notifications are fully implemented in the demo adapter and are written
by incident, test, outage, station and advisory flows. The bell badge, filters,
read/unread actions and role-specific notification centers are Module 8 work.
They are persisted with the rest of the demo data and cleared by **Reset demo
data**.

### Web Push

Web Push is not enabled in this build. To add it:

1. Generate VAPID keys and keep the private key in an Edge Function secret.
2. Register a push subscription in the service worker.
3. Store subscriptions per user server-side.
4. Fan out notifications from an Edge Function after the database insert.

The notification center remains the fallback when push permission is denied.

### SMS fallback (implemented)

`SmsFallbackCard` builds a standard `sms:` deep link:

```text
sms:+639171234567?body=WaterTrack%3A%20...
```

The phone opens its SMS composer with the message prefilled. No gateway, API key
or data connection is required. The hotline comes from
`settings.notifications.sms_number`, with `VITE_BARANGAY_SMS_NUMBER` as the
fallback. Admins can change it in **Admin → Settings**, and the seed includes a
default value.

Use cases wired in the UI:

- incident report — purok, category, urgency and description,
- advisory request — purok and a request to receive SMS advisories,
- notification center — general barangay concern,
- offline sync — concern when data is unavailable.

### Automated SMS gateway (optional, server-side)

For outbound advisories or inbound keyword reports, use a Philippine SMS gateway
(Semaphore, Movider, Twilio, etc.) behind an Edge Function:

- store the API key as a Supabase secret, never in `.env.local` or a `VITE_*`
  variable,
- send critical advisories only after explicit admin action,
- log delivery status and failures,
- rate-limit and validate inbound messages before creating a report,
- include opt-out and standard-rate language,
- keep SMS content free of resident names and health details.

The SQL verification suite already exercises an SMS parser; the current app
surface uses the `sms:` composer fallback rather than an automatic gateway.

---

## 10. Privacy, retention and operations

- **RA 10173 / DPA 2012**: collect the minimum PII, tell residents why the data is
  collected, and never expose individual illness records to residents.
- **Health data**: `illness_cases` stores purok, age band, sex and onset week
  only. No names, addresses or household links.
- **Retention**: `privacy.retention_days` is editable in Admin → Settings
  (default 365). Define a scheduled job to anonymise or delete expired audit and
  illness records.
- **Audit**: privileged actions write append-only `audit_logs`; do not grant
  UPDATE/DELETE to application roles.
- **Photos**: private buckets, compressed before upload, signed URLs only.
- **Backups**: enable Supabase daily backups and test a restore before rollout.
- **Access review**: remove inactive staff, rotate service keys, and keep the
  admin role small.
- **Incident response**: document who can export data, how a breach is reported,
  and how residents request correction or deletion.

---

## 11. Deployment checklist

Before deploy:

- [ ] `.env.local` / host env uses the intended data mode.
- [ ] `npm run typecheck`, `npm run build` and `npm run db:verify` pass.
- [ ] Barangay name, city, map centre and SMS hotline are correct.
- [ ] Demo seed is removed or gated for production.
- [ ] SPA fallback, HTTPS and cache headers are configured.
- [ ] PWA icons and manifest load at `/manifest.webmanifest`.
- [ ] Admin settings are reviewed; SMS fallback switch is intentional.

After deploy:

- [ ] Sign in as each role and check the role-specific home screen.
- [ ] Refresh a deep link and confirm it does not 404.
- [ ] Install the PWA on an Android phone and open it offline.
- [ ] Submit an offline report, reconnect, and confirm `/sync` drains.
- [ ] Open a notification action and confirm the destination.
- [ ] Tap an SMS fallback link and confirm the composer opens.
- [ ] Switch EN / FIL / CEB and light / dark.
- [ ] Export a CSV and PDF from Admin → Reports.

---

## 12. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Blank page on a deep link after refresh | Host is missing the SPA fallback; rewrite all paths to `index.html`. |
| “Live Supabase mode is not wired yet” | Expected until `SupabaseAdapter` is implemented; use `VITE_DATA_MODE=demo`. |
| PWA install prompt does not appear | Requires HTTPS, a valid manifest and icons; check the service worker in DevTools. |
| OSM map tiles are blank | Tiles need network on first load and may be blocked by an ad-blocker; the purok grid fallback still works. |
| Reset demo data does nothing | Close other tabs, reload, and try again; IndexedDB upgrades can be blocked. |
| Offline queue stays pending | Reconnect and tap **Sync now**; check the error on each `/sync` card. |
| Notifications do not update the bell | Marking read dispatches `wt:notifications`; navigate or reload if an old tab is stale. |
| SMS link opens the wrong app | The `sms:` handler is controlled by the phone; copy the hotline as a fallback. |
| `npm run db:verify` fails | Ensure the Supabase stub SQL is intact and Node can load `@electric-sql/pglite`. |

---

## 13. Key files

| File | Why it matters |
| --- | --- |
| `src/data/adapters/types.ts` | `DataAdapter` contract shared by demo and live |
| `src/data/adapters/indexeddb.ts` | Demo store, offline outbox, replay |
| `src/data/adapters/supabase.ts` | Live transport scaffold to implement |
| `src/data/db.ts` | IndexedDB stores, seed/reset, outbox events |
| `src/data/seed.ts` | Deterministic demo dataset and `SEED_VERSION` |
| `src/providers/NetworkProvider.tsx` | Online state, pending count, last sync |
| `src/screens/shared/NotificationsScreen.tsx` | Notification center |
| `src/screens/shared/OfflineSyncScreen.tsx` | Sync queue UI |
| `src/screens/admin/AdminSettingsScreen.tsx` | Thresholds, operations, SMS, retention |
| `src/components/SmsFallbackCard.tsx` | `sms:` deep-link fallback |
| `supabase/migrations/*.sql` | Schema, RLS, functions, storage |
| `supabase/seed/seed.sql` | Live seed |
| `scripts/db-verify.mjs` | 94 local database assertions |
