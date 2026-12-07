# WaterTrack 💧

**A Mobile-Based Clean Water and Sanitation Monitoring and Reporting System for Barangays**

WaterTrack is a mobile-first web app (installable PWA) for Philippine barangays. Residents
rate their daily water, report sanitation problems and scan QR codes on water sources.
BHWs log field tests and inspections. The barangay admin sees one dashboard with incidents,
unsafe sources, sanitation scorecards and water–health risk by purok.

| | |
| --- | --- |
| **Stack** | React 18 · TypeScript · Vite · Tailwind · Leaflet · Recharts · jsPDF |
| **Backend** | Supabase-ready (Postgres + RLS + Auth + Storage), offline-first |
| **Demo mode** | Fully clickable with a local IndexedDB database — no keys required |
| **Roles** | Resident · BHW / Inspector · Barangay Admin |
| **Languages** | English · Filipino · Cebuano |
| **Privacy** | DPA 2012 (RA 10173) aligned — minimal PII, anonymised health data |

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # typecheck + production bundle in dist/
npm run preview      # serve the built bundle
```

No `.env` file is required: with `VITE_DATA_MODE=demo` the app seeds itself in
IndexedDB on first load.

## Documentation

| Doc | Contents |
| --- | --- |
| [`docs/01-architecture.md`](docs/01-architecture.md) | Layers, folder structure, route/role map, key flows, performance budget |
| [`docs/02-database-schema.md`](docs/02-database-schema.md) | 19 entities, keys, relationships, indexes, views, seed data |
| [`docs/03-security-rules.md`](docs/03-security-rules.md) | RLS matrix, guarded RPCs, storage rules, DPA 2012 privacy mapping |
| [`docs/04-setup-deployment.md`](docs/04-setup-deployment.md) | Demo/live setup, seeding, hosting, PWA install, SMS gateway notes |
| [`docs/05-ui-ux-wireframes.md`](docs/05-ui-ux-wireframes.md) | 41-screen UI/UX brief, flows, states, Figma recreation guide |
| [`docs/wireframes/index.html`](docs/wireframes/index.html) | Interactive wireframe board — open directly in a browser |
| [`docs/figma-preview/index.html`](docs/figma-preview/index.html) | High-fidelity Figma preview — all 41 frames, print/PDF ready |
| [`figma-plugin/README.md`](figma-plugin/README.md) | Figma Desktop plugin — generates one organized All screens board |
| [`AI_DISCLOSURE_LOG.md`](AI_DISCLOSURE_LOG.md) | AI tools, models, verbatim prompts, review/testing notes, and contribution-verification status |
| [`android/README.md`](android/README.md) | Native Android APK — build steps, Gemini setup, architecture, and verification status |
| [`android/AI_LOG.md`](android/AI_LOG.md) | ITMSD 1 prompt and verification log for the Android app |

## AI disclosure

Parts of WaterTrack were developed with AI assistance through OpenCode. The
[`AI_DISCLOSURE_LOG.md`](AI_DISCLOSURE_LOG.md) records the verified models,
44 project-related prompt submissions (40 distinct texts), the components
that received assistance, the review and testing process, and the contribution
records that still require team verification.

## Native Android final project (ITMSD 1)

`android/` contains **WaterTrack AI**, a native Kotlin + Jetpack Compose app for
the ITMSD 1 final project. It uses the Gemini API for a domain chatbot and an
embedded household safety-plan flow, stores chat and plans in SQLite, and keeps
the API key in the Android Keystore.

- **Build:** `cd android` then `.\gradlew.bat assembleRelease`
- **APK:** `dist/Consigna_WaterTrackAI.apk` (built locally; not committed)
- **Guide:** [`android/README.md`](android/README.md)
- **Prompt/verification log:** [`android/AI_LOG.md`](android/AI_LOG.md)

The APK is signed with a local release key that is excluded from Git. Without a
Gemini key the app runs in clearly labelled Demo Mode.

## Database

```bash
npm run db:verify    # runs migrations + seed in PGlite, 94 assertions
```

`supabase/migrations/0001_schema.sql` → 19 tables · `0002_rls.sql` → row-level
security · `0003_functions.sql` → thresholds, clustering, ticket state machine,
views · `0004_storage.sql` → photo buckets · `supabase/seed/seed.sql` → 5 puroks,
10 sources, 20 reports.

Demo accounts (password `WaterTrack123!`): `admin@`, `bhw1..5@`, `resident1..15@`
`watertrack.ph`. The demo OTP is `123456`.

`resident14@` (Nena Castillo) and `resident15@` (Rico Alonzo) are P1 households
with no rating yet today, so two cloudy submissions demonstrate the 3-in-6h
probable-incident trigger.

A pending BHW account (`bhw6@watertrack.ph`, Liza Mercado) is seeded so the
admin approval flow can be tried immediately. Admins can also create new BHW
or admin logins from **Users → New staff**.

For the source QR demo, sign in as a BHW and open **Sources → Scan QR**. The
scanner accepts the printed `WT1:` payload, a source code such as `WS-P1-01`,
or a pasted source profile URL. The manual-code field is the reliable fallback
when the browser has no camera. Sources without a test in the last 30 days are
marked **Test due**; logging a failing test updates the source status and sends
an in-app alert to active residents in that purok. Admins can register a new
water point or edit its details from **Sources → New source / Edit source**.

### Incident reporting & tracking

Residents report a problem from **Report** (or **My reports → New report**).
Each report becomes a ticket such as `WT-2026-001005` with a category, urgency,
optional compressed photo and a public timeline.

The ticket lifecycle is `submitted → verified → assigned → in progress →
resolved → closed`, with `reopened` available when the resident says the fix did
not work. Admins triage, assign the BHW for the ticket's purok, add updates and
mark a ticket resolved. BHWs see tickets in their own purok and can manage only
tickets assigned to them. Residents confirm a resolved ticket from **My
reports**; confirming closes it, while “still broken” reopens it and notifies
barangay staff. Every status change, assignment, remark and resident
confirmation is written to the ticket timeline, and in-app notifications are
created for the reporter, assignee and admins as appropriate.

### Outages, refilling stations & sanitation

The **Outage board** lists active and past interruptions with the affected
puroks, start time and ETA. Residents confirm **Water is back** or **Still no
water**; three “water back” updates with a 60% majority restore the outage,
while repeated “still no water” updates push the ETA by two hours. Admins post
or edit interruptions and can mark them ongoing, restored or cancelled.

**Refilling stations** have a public profile with permit status, community
rating and a 30-day inspection badge. Residents can read the latest
transparency checklist item by item. BHWs inspect stations in their own purok
and mark each item pass/fail; the weighted score (90% compliant, 75–89% needs
improvement, below 75% non-compliant) updates the station and notifies admins
when follow-up is required. Admins can add or edit stations and link a station
to a tested water source.

The **Sanitation monitor** gives residents their household toilet and
desludging status plus their purok scorecard. BHWs and admins record household
surveys (toilet type, shared use, drainage, open defecation, last desludging
and optional photo). The next desludging date is calculated from the household
interval, and overdue or due-soon households appear in the reminder list.
Scorecards aggregate toilet coverage, drainage issues, open-defecation sites,
desludging overdues and open sanitation reports by purok. Household-level
records stay visible only to staff.

### Health correlation & barangay analytics

**Health watch** (BHW and admin) records anonymised weekly illness counts by
purok, age band and sex, then combines 4-week cases, water complaints and
30-day unsafe tests into a 0-100 risk score per purok. BHWs see their own
purok; admins can filter all puroks and open the same view from **Health**.
No names, addresses or household links are stored.

Residents get a privacy-safe **Health & water** page with their purok pulse,
source status, active advisories, outage notices, symptoms that need a health
center visit and household prevention tips. Individual illness records are
never shown to residents.

**Reports** (`/admin/reports`) adds a period and purok filter, ten KPIs, rating
trend, source status, incidents by category and purok, resolution time, a purok
scorecard and recent incidents. The same filtered incident set can be exported
as CSV or as a multi-section PDF summary. Exports contain aggregates and ticket
fields only, never resident names.

### Notifications, offline sync & SMS fallback

Every role has a **notification center** (`/resident/notifications`,
`/bhw/notifications`, `/admin/notifications`). The bell shows an unread count,
and the center filters by All / Unread / notification type, groups items into
Today and Earlier, and supports mark read, mark unread and mark all read. Action
links open the relevant ticket, source, outage or advisory page.

When the phone loses its connection, ratings, reports, test logs, surveys and
inspections are written locally and queued. The **Offline & sync** screen
(`/sync`) shows connection state, pending items, the last sync time, each queued
change and recent sync activity. The queue replays automatically when the
browser reconnects; **Sync now** retries manually. In demo mode the replay marks
items as synced locally — the live Supabase transport is still a scaffold.

**SMS fallback** cards appear on incident reporting, advisories, notifications
and the sync screen. They open the phone's SMS composer with a prefilled message
to the barangay hotline, so a resident with no data can still ask for help. The
hotline and the SMS-fallback switch are configured in **Admin → Settings**,
together with water-quality thresholds, operations intervals and privacy
retention.

> Live Supabase mode is not wired yet. The schema, RLS, functions and seed are
> complete; the adapter throws a clear configuration error until the PostgREST
> transport is implemented. See `docs/04-setup-deployment.md`.

## Build progress

- [x] **Module 0** — foundation: toolchain, design tokens, PWA, folder skeleton
- [x] **Module 1** — database schema & security rules (verified 94/94)
- [x] **Module 2** — auth, OTP, roles, offline store, dashboards, admin users
- [x] **Module 3** — daily water pulse, purok heat map, auto probable incidents, advisories
- [x] **Module 4** — water sources, QR profiles, BHW test logs, unsafe-source alerts
- [x] **Module 5** — incident reporting, triage, assignment, lifecycle & tracking
- [x] **Module 6** — outage board, refilling-station transparency, sanitation scorecards & desludging
- [x] **Module 7** — health correlation & admin analytics
- [x] **Module 8** — notification center, offline sync, SMS fallback, admin settings, deploy docs

## Design system

| Token | Value | Use |
| --- | --- | --- |
| `brand-500` | `#0288D1` | primary actions, headers |
| `safe` | `#0FA36B` | safe source / resolved / good rating |
| `caution` | `#E39A02` | caution, for-improvement, pending |
| `danger` | `#D8382B` | unsafe, overdue, still-not-fixed |
| `nodata` | `#8A9BA6` | gray heat-map cells, placeholders |

Base font 15–16 px, tap targets ≥ 48 px, rounded 2xl cards, light & dark themes.
