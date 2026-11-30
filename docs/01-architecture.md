# WaterTrack — Architecture

> **WaterTrack: A Mobile-Based Clean Water and Sanitation Monitoring and Reporting
> System for Barangays.**
> One codebase → installable Android PWA for residents & BHWs + responsive web
> dashboard for the barangay admin. Offline-first, Supabase-ready, DPA-2012 aligned.

---

## 1. Why this shape

| Requirement | Decision |
| --- | --- |
| Android-first, low-end devices | PWA (React + Vite), no native shell. Route-level code splitting keeps Leaflet, Recharts and jsPDF out of the first route; the main chunk is ~163 kB gzip. |
| Admin dashboard on desktop | Same SPA, separate `/admin` route tree with a responsive desktop layout. One design system, one data layer. |
| Slow / no connection | Repository layer reads from IndexedDB first ("local truth"). Offline writes go to an **outbox** and replay on reconnect. |
| Two backends possible | `DataAdapter` interface with `IndexedDbAdapter` (demo, active) and `SupabaseAdapter` (live transport scaffold). Swap via `VITE_DATA_MODE`. |
| Privacy (RA 10173) | Health data stored without identifiers (purok + age band only), resident PII confined to `users`/`households`, audit log on every privileged action. |

### Non-goals

No native modules and no server-side rendering. The app must run from a static
host (Netlify/Vercel/Firebase Hosting/GitHub Pages) plus Supabase.

### Current data-mode caveat

Demo mode is the fully working path in this build. The Supabase schema, RLS,
functions, storage policies and seed SQL are complete and verified, and the
`SupabaseAdapter` contract is in place, but its PostgREST transport is still a
clear-error scaffold. See [`04-setup-deployment.md`](04-setup-deployment.md) for
the live-mode checklist and the adapter boundary that must be implemented.

---

## 2. Layered architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│  PRESENTATION                                                        │
│  routes/  screens/*  components/ui  components/layout  charts  map    │
│  ─ role-aware route guards, mobile shell + admin shell, i18n, theme   │
└───────────────▲──────────────────────────────────────────────────────┘
                │ hooks (useAsync, useUnreadNotifications, useSmsHotline)
┌───────────────┴──────────────────────────────────────────────────────┐
│  APPLICATION / DOMAIN                                                │
│  domain/*.ts — pure functions, zero I/O:                             │
│    thresholds.ts   pH/chlorine/turbidity → Safe|Caution|Unsafe        │
│    pulse.ts        1/household/day rule, 3-in-6h probable incident    │
│    incident.ts     state machine + allowed transitions + SLA clock    │
│    outage.ts       ETA recalculation from confirmations               │
│    sanitation.ts   scorecard, desludging due dates                    │
│    risk.ts         health × complaints × unsafe tests correlation     │
└───────────────▲──────────────────────────────────────────────────────┘
                │ typed repository calls, never raw SQL in components
┌───────────────┴──────────────────────────────────────────────────────┐
│  DATA                                                                │
│  data/types.ts (entity contracts)                                    │
│  data/repositories/*.ts (one per aggregate, adapter-agnostic)         │
│  data/adapters/indexeddb.ts  ◄── demo mode, seeded, offline outbox    │
│  data/adapters/supabase.ts   ◄── live mode transport scaffold         │
│  data/db.ts (IndexedDB stores, outbox events, demo reset)             │
└───────────────▲──────────────────────────────────────────────────────┘
                │
┌───────────────┴──────────────────────────────────────────────────────┐
│  PLATFORM                                                            │
│  Supabase: Postgres + RLS, Auth (OTP), Storage (compressed photos),   │
│            Realtime (tickets, advisories), Edge Functions (SMS webhook,│
│            nightly aggregation, push fan-out)                         │
│  Browser:  IndexedDB (idb), Cache Storage (Workbox), BarcodeDetector/  │
│            jsQR, Geolocation, Notification API, Service Worker        │
└──────────────────────────────────────────────────────────────────────┘
```

**Rule of thumb:** a screen may only know `repositories` + `domain`. It never
touches IndexedDB or `supabase-js` directly. That is what makes demo mode and
live mode interchangeable, and what keeps the domain logic testable.

---

## 3. Folder structure

```
D:\TRICODYN
├─ index.html
├─ package.json
├─ vite.config.ts                 # PWA manifest, Workbox tile cache, chunk splits
├─ tailwind.config.js             # brand ramp + safe/caution/danger + vars
├─ tsconfig.json                  # "@/*" -> "src/*"
├─ .env.example                   # demo vs supabase, barangay identity
│
├─ docs/
│  ├─ 01-architecture.md          # ← this file
│  ├─ 02-database-schema.md       # 19 entities, keys, relationships, views
│  ├─ 03-security-rules.md        # RLS, guarded RPCs, storage, DPA mapping
│  └─ 04-setup-deployment.md      # demo/live setup, seeding, hosting, SMS
│
├─ supabase/
│  ├─ migrations/
│  │  ├─ 0001_schema.sql          # 19 tables, enums, FKs, indexes
│  │  ├─ 0002_rls.sql             # row-level security per role
│  │  ├─ 0003_functions.sql       # pulse aggregation, ticket FSM, risk view
│  │  └─ 0004_storage.sql         # buckets + policies
│  └─ seed/
│     └─ seed.sql                 # puroks, households, sources, reports, demo accounts
│
├─ public/
│  ├─ favicon.svg
│  ├─ icons/                      # 192/512 + maskable PNG
│  └─ robots.txt
│
├─ scripts/
│  ├─ db-verify.mjs               # PGlite migration + seed assertions (94 checks)
│  ├─ seed-auth.mjs               # optional Supabase Admin API account creation
│  └─ gen-icons.ps1               # regenerate PWA icons
│
└─ src/
   ├─ main.tsx                    # React root + Router + providers
   ├─ App.tsx                     # app shell + <AppRouter/>
   ├─ routes/
   │  ├─ AppRouter.tsx            # role-aware route tree
   │  ├─ guards.tsx               # RequireAuth, RequireRole, PublicOnly, HomeRedirect
   │  └─ paths.ts                 # single source of truth for URLs
   │
   ├─ providers/
   │  ├─ ThemeProvider.tsx        # light/dark/system, persisted
   │  ├─ AuthProvider.tsx         # session, role, active household
   │  ├─ NetworkProvider.tsx      # online/offline, outbox replay, last sync
   │  └─ ToastProvider.tsx
   │
   ├─ hooks/
   │  ├─ useAsync.ts              # loading/error/reload wrapper
   │  ├─ useUnreadNotifications.ts
   │  └─ useSmsHotline.ts
   │
   ├─ lib/
   │  ├─ cn.ts                    # class merge helper
   │  ├─ env.ts                   # typed import.meta.env
   │  ├─ errors.ts                # AppError → translated message
   │  ├─ export.ts                # CSV / PDF report helpers
   │  ├─ format.ts                # dates, relative time, numbers
   │  ├─ id.ts                    # uuid / short codes (WT-2026-000123)
   │  ├─ image.ts                 # canvas downscale → compressed JPEG
   │  ├─ labels.ts                # enum → i18n key maps
   │  └─ status.ts                # enum → badge tone maps
   │
   ├─ data/
   │  ├─ types.ts                 # 19 entity types + enums + DTOs
   │  ├─ entities.ts              # IndexedDB entity names
   │  ├─ seed.ts                  # deterministic demo dataset (SEED_VERSION)
   │  ├─ db.ts                    # IndexedDB stores, seed/reset, outbox
   │  ├─ adapters/
   │  │  ├─ types.ts              # DataAdapter interface
   │  │  ├─ indexeddb.ts          # demo mode
   │  │  └─ supabase.ts           # live transport scaffold
   │  └─ repositories/
   │     ├─ advisories.ts         ├─ incidents.ts       ├─ ratings.ts
   │     ├─ analytics.ts          ├─ notifications.ts   ├─ sanitation.ts
   │     ├─ auth.ts               ├─ outages.ts         ├─ settings.ts
   │     ├─ health.ts             ├─ puroks.ts          ├─ sources.ts
   │     ├─ stations.ts           ├─ stats.ts           ├─ sync.ts
   │     └─ users.ts
   │
   ├─ domain/                     # pure, testable, no imports from data/
   │  ├─ thresholds.ts
   │  ├─ pulse.ts
   │  ├─ incident.ts
   │  ├─ outage.ts
   │  ├─ sanitation.ts
   │  ├─ source.ts
   │  ├─ station.ts
   │  ├─ advisory.ts
   │  └─ risk.ts
   │
   ├─ i18n/{en,fil,ceb}.ts        # flat key dictionaries
   │
   ├─ components/
   │  ├─ ui/                      # Button, Input, Dialog, Badge, Card,
   │  │                           # Avatar, StatTile, Feedback
   │  ├─ layout/                  # MobileShell, BottomNav, HeaderActions,
   │  │                           # AdminShell
   │  ├─ charts/                  # ChartCard
   │  └─ *.tsx                    # PhotoPicker, PulseCard, PurokHeatMap,
   │                              # SmsFallbackCard, QuickAction, forms, QR
   │
   ├─ screens/
   │  ├─ auth/                    # Login, Register, OTP, PendingApproval
   │  ├─ resident/                # Home, Pulse, RateWater, ReportIncident,
   │  │                           # Advisories, ResidentHealth
   │  ├─ bhw/                     # Dashboard, ScanSource, SourceTest,
   │  │                           # StationInspect, SanitationSurvey
   │  ├─ admin/                   # Dashboard, Analytics, Users, Settings
   │  ├─ shared/                  # Sources, SourceDetail, Incidents,
   │  │                           # IncidentDetail, Outages, Stations,
   │  │                           # StationDetail, Sanitation, Health,
   │  │                           # Notifications, OfflineSync, PurokMap
   │  ├─ ProfileScreen.tsx
   │  ├─ OnboardingScreen.tsx
   │  └─ NotFoundScreen.tsx
   │
   └─ styles/index.css            # design tokens, dark mode, base utilities
```

---

## 4. Role & route map

| Route | Resident | BHW | Admin | Layout |
| --- | :-: | :-: | :-: | --- |
| `/` redirect · `/welcome` · `/login` · `/register` · `/verify` | ✓ | ✓ | ✓ | bare |
| `/pending` (awaiting staff approval) | – | ✓ | – | bare |
| `/resident` home | ✓ | – | – | mobile |
| `/resident/pulse` · `/resident/rate` · `/resident/map` | ✓ | – | – | mobile |
| `/resident/report` · `/resident/reports` · `/resident/reports/:incidentId` | ✓ | – | – | mobile |
| `/resident/water` · `/resident/water/:sourceId` | ✓ | – | – | mobile |
| `/resident/stations` · `/resident/stations/:stationId` | ✓ | – | – | mobile |
| `/resident/outages` · `/resident/sanitation` · `/resident/health` | ✓ | – | – | mobile |
| `/resident/advisories` · `/resident/notifications` · `/resident/alerts` | ✓ | – | – | mobile |
| `/resident/profile` | ✓ | – | – | mobile |
| `/bhw` dashboard · `/bhw/tasks` · `/bhw/map` | – | ✓ | – | mobile |
| `/bhw/scan` · `/bhw/sources` · `/bhw/sources/:sourceId` · `/bhw/sources/:sourceId/test` | – | ✓ | – | mobile |
| `/bhw/incidents` · `/bhw/incidents/:incidentId` | – | ✓ | – | mobile |
| `/bhw/stations` · `/bhw/stations/:stationId` · `/bhw/stations/:stationId/inspect` | – | ✓ | – | mobile |
| `/bhw/surveys` · `/bhw/surveys/:householdId` · `/bhw/health` | – | ✓ | – | mobile |
| `/bhw/notifications` · `/bhw/profile` | – | ✓ | – | mobile |
| `/admin` dashboard · `/admin/map` | – | – | ✓ | desktop |
| `/admin/incidents` · `/admin/incidents/:incidentId` | – | – | ✓ | desktop |
| `/admin/sources` · `/admin/sources/:sourceId` · `/admin/sources/:sourceId/test` | – | – | ✓ | desktop |
| `/admin/stations` · `/admin/stations/:stationId` · `/admin/stations/:stationId/inspect` | – | – | ✓ | desktop |
| `/admin/outages` · `/admin/sanitation` · `/admin/sanitation/:householdId/survey` | – | – | ✓ | desktop |
| `/admin/health` · `/admin/reports` | – | – | ✓ | desktop |
| `/admin/users` · `/admin/settings` · `/admin/notifications` · `/admin/profile` | – | – | ✓ | desktop |
| `/notifications` · `/sync` | ✓ | ✓ | ✓ | role shell |
| `/alerts` | ✓ | ✓ | ✓ | redirect to notification center |

Rules are enforced twice: route guard in the SPA (`RequireRole`) **and** RLS in
Postgres. Hiding a button is never the security boundary.

---

## 5. Key flows

### 5.1 Daily water pulse → probable incident

```
Resident taps "Cloudy"  ──►  domain.pulse.validate()
      │                        ├─ one rating per household per day
      │                        └─ window = same purok, same problem, 6 h
      ▼
ratingsRepo.create()  ──►  domain.pulse.detectCluster()
                               │ count ≥ 3 distinct households
                               ▼
                        incidentsRepo.create({ origin:'auto', type:'probable' })
                               ▼
                        notifications → Admin + BHW (in-app)
```

Aggregation runs client-side for instant feedback in demo mode and in an Edge
Function / cron for live mode, so tampering with the client clock cannot create
phantom incidents.

### 5.2 Test log → status

```
QR scan (jsQR / BarcodeDetector)
   → decodeWaterTrackQr() → sourceId (short code)
   → BHW test form (pH, turbidity, chlorine, H2S, bacteria)
   → domain.thresholds.compute(test, settings.thresholds)
   → WaterTests row + WaterSources.status/last_test_date (denormalized cache)
   → notification to residents in the purok and to admins
```

### 5.3 Ticket lifecycle

`Submitted → Verified → Assigned → InProgress → Resolved → Closed`, plus
`Reopened` when the resident answers "Still not fixed". Every transition writes
an `IncidentUpdates` row (actor, from, to, remark, photo) and a notification.
`SLA` = `resolved_at - submitted_at`, surfaced in the dashboard and reports.

### 5.4 Notifications & SMS fallback

```
Domain action / admin update
   → notificationsRepo.create({ userId, type, title, body, actionUrl })
   → unread bell badge (useUnreadNotifications)
   → /resident|bhw|admin/notifications
        ├─ filter All / Unread / type
        ├─ group Today / Earlier
        ├─ mark read / unread / all read
        └─ Open → role-appropriate destination

No data connection?
   → SmsFallbackCard
   → hotline from settings.notifications.sms_number (env fallback)
   → sms:<number>?body=<prefilled message>
   → phone's SMS composer (no gateway required)
```

The in-app notification center is the source of truth for this build. Web Push
and an SMS gateway are deployment integrations, not hidden requirements of the
demo.

### 5.5 Offline write path

```
UI action ──► repository.write() ──► IndexedDB (optimistic)
                                   └► outbox{op, entity, payload, attempts}
                                             │  only while navigator.onLine === false
NetworkProvider online ──► data.flushOutbox()
   demo  → mark queued items synced, update wt.lastSync
   live  → replay to PostgREST (adapter transport to be implemented)
   event → wt:outbox refreshes pending chips and /sync
```

Failed items stay visible in `/sync` with their last error. The demo queue is
stored in the browser only; logging out does not delete it, and **Reset demo
data** clears it.

---

## 6. Performance budget (low-end Android)

| Concern | Mitigation |
| --- | --- |
| First paint | Route-level `React.lazy` for Health and Admin analytics; Leaflet/Recharts/jsPDF stay in separate chunks |
| Images | `lib/image.ts` downscales before upload (~120–180 KB JPEG) |
| Lists | No windowing needed (< 500 rows/view); summaries precomputed per purok |
| Maps | Single Leaflet instance, tiles cached 30 days by Workbox, heat layer built from pre-aggregated purok points (≤ 40 circles) |
| Charts | Recharts SVG, no animation on first render, max 30 buckets |
| Fonts | System stack only — no webfont round-trip |
| Tap targets | ≥ 48 px, base font 15–16 px, `prefers-reduced-motion` respected |

Latest production build: 2,937 modules, 24 PWA precache entries. Main JS is
642.7 kB (163.4 kB gzip); map, charts, PDF and QR code are split into their own
chunks. Vite warns that the main and charts chunks exceed 500 kB minified; both
are within a reasonable gzip budget, but further route splitting is the next
optimisation if the first route needs to shrink.

---

## 7. Security & privacy posture (detail in `03-security-rules.md`)

- Auth: phone OTP via Supabase Auth (demo mode = fixed `123456`, clearly labelled).
- Every table has `deleted_at timestamptz` (soft delete) and `created_at/updated_at`.
- RLS is deny-by-default; residents see only their household, their reports, and
  public data (sources, advisories, outages, stations).
- `IllnessCases` stores **no name, no address** — only purok + age band + sex +
  onset week. Safe to expose in aggregate to BHW/Admin only.
- Photos live in private buckets, served as short-lived signed URLs.
- `AuditLogs` is append-only (no UPDATE/DELETE policy) and records actor, action,
  entity, before/after diff.
- GPS is captured at submit time only, rounded to ~11 m for public display.

---

## 8. Module delivery order

| # | Module | Deliverables | Status |
| --- | --- | --- | --- |
| 0 | Foundation | toolchain, tokens, folder skeleton, PWA, this doc | ✅ |
| 1 | Schema & security | 19-table SQL, enums, FKs, indexes, RLS, storage, seed SQL, 94/94 checks | ✅ |
| 2 | Auth | providers, repository, onboarding/login/register/OTP, role guards, offline store | ✅ |
| 3 | Water Pulse | rating flow, aggregation, heat map, resident home, advisories, i18n | ✅ |
| 4 | Sources & QR | CRUD, QR generate/scan, test log, auto status, history | ✅ |
| 5 | Incidents | submit, timeline FSM, assignment, resolution proof, notifications | ✅ |
| 6 | Outages / Stations / Sanitation | outage board + ETA, station checklist, scorecards | ✅ |
| 7 | Health & Admin | illness log, correlation dashboard, KPIs, charts, reports, CSV/PDF | ✅ |
| 8 | Notifications & offline | notification center, sync queue UI, SMS fallback, admin settings, setup/deploy docs | ✅ |
