# WaterTrack — UI/UX Wireframes

**Status:** Complete wireframe brief for review and Figma recreation  
**Visual board:** [`docs/wireframes/index.html`](wireframes/index.html) — open directly in a browser  
**Product:** WaterTrack — A Mobile-Based Clean Water and Sanitation Monitoring and Reporting System for Barangays

> **Resident experience update (Water Bills & Payments).** The shipping resident app now uses the
> tab bar **Home · My Bills · Report · Alerts · Profile**. My Bills adds a water-bill dashboard, a
> detailed current bill, a clearly labelled demo payment flow (method → review → *Simulate
> verification (demo)* → digital receipt) and payment-history filters. My Reports remains as a
> hidden shared route with back navigation. The canonical visual deliverable is now
> [`Figma Design/`](../Figma%20Design/README.md) (light, dark and wireframe SVGs plus a Figma
> importer). The sections below that describe the earlier Pulse-based resident flow are kept for
> historical context.

---

## 1. What this deliverable is

This is a complete, low-fidelity UI/UX wireframe set for WaterTrack. It covers the public
entry points, the 16 resident screens, the 7 BHW field screens, the 7 admin target areas
(expanded into 11 frames) and the shared notification/offline states. It is deliberately grayscale: blue is used only for
primary actions, selected states and links, so layout and hierarchy can be reviewed before
visual polish.

The wireframes are derived from the existing product requirements and the implemented app:

- three roles: Resident, BHW / Inspector, Barangay Admin;
- mobile-first PWA for low-end Android phones, with a desktop-first admin console;
- offline-first behaviour and SMS fallback;
- DPA 2012 (RA 10173) privacy rules, including anonymised health data;
- English, Filipino and Cebuano;
- water blue `#0288D1`, safe green, amber caution, red unsafe.

The board is not a pixel-perfect visual design. It is a shared blueprint for product review,
Figma recreation and implementation QA.

### How to use it

| Audience | Use |
| --- | --- |
| Product / barangay staff | Walk each role journey and confirm the information hierarchy and wording. |
| UI designer | Recreate the 390 × 844 and 1440 × 900 frames in Figma using the component list in §15. |
| Front-end developer | Use the primary action and state notes on every frame as acceptance criteria. |
| QA | Test every listed state, especially offline, empty, error and permission-denied. |

The visual board has role and device filters, a **Focus** button on every frame and a
**Print / PDF** button for review packets.

---

## 2. UX goals

1. **One clear next action per screen.** A resident should always know whether to rate water,
   report a problem, read an advisory or confirm a fix.
2. **Work offline without fear.** Every field action must save locally, show a queued state and
   sync automatically. The user should never lose a report because the signal dropped.
3. **Low-literacy friendly.** Short sentences, common Filipino/English words, large taps, clear
   icons and no decorative jargon.
4. **Trust through transparency.** Show who assigned a ticket, when a source was last tested,
   why a source is unsafe and what happens next.
5. **Privacy by default.** Residents see purok-level health information only. Staff-only notes,
   contact details and household records never appear in resident views or exports.
6. **One system, three rhythms.** Residents use the app daily; BHWs use it in the field; admins
   use a desktop console for triage, reporting and configuration.

### Non-goals

- This is not a marketing site or a social feed.
- The admin console is not a full GIS or a replacement for the barangay's official records.
- Health data is not diagnostic; the app shows risk signals and prevention guidance only.

---

## 3. Target users

### 3.1 Resident

| | |
| --- | --- |
| **Context** | At home or at a shared tap, often on a low-end Android phone with limited data. |
| **Goals** | Know if the water is safe, report a problem quickly, track the fix, read advisories. |
| **Pain points** | Not knowing who to call, repeated reports with no feedback, unclear water source status. |
| **Needs** | One-tap pulse, photo + location report, plain-language status, SMS fallback, notifications. |
| **Success** | Report submitted in under 2 minutes; resident can see the ticket timeline without calling. |

### 3.2 BHW / Inspector

| | |
| --- | --- |
| **Context** | In the field, one hand free, bright sunlight, weak signal, sometimes wearing gloves. |
| **Goals** | Find the assigned source or station, log a test, complete a survey, update a ticket. |
| **Pain points** | Paper forms, duplicate entries, losing data when the signal drops, unclear thresholds. |
| **Needs** | QR scan, large form controls, auto-computed status, offline queue, clear due dates. |
| **Success** | A source test or survey is completed and synced without retyping or returning to the hall. |

### 3.3 Barangay Admin

| | |
| --- | --- |
| **Context** | At the barangay hall on a laptop or tablet; needs a complete picture before assigning work. |
| **Goals** | Triage incidents, spot unsafe sources, post advisories/outages, approve staff, export reports. |
| **Pain points** | Scattered reports, no audit trail, manual consolidation for council reports. |
| **Needs** | Dense but scannable tables, filters, map, KPIs, export, role management, settings. |
| **Success** | A critical incident is assigned in under 3 minutes; a monthly report is exported in one click. |

---

## 4. Information architecture

### 4.1 Public / authentication

```text
Welcome / onboarding
├── Log in
│   ├── Password login
│   └── OTP login
├── Create account
│   └── Verify OTP
└── Pending approval (BHW / staff)
```

### 4.2 Resident

```text
Home
├── Water pulse / rate water
├── Purok map
├── Report a problem
│   └── My reports
│       └── Report detail / timeline
├── Water sources
│   └── Source detail
├── Refilling stations
│   └── Station detail
├── Outage board
├── Sanitation scorecard
├── Health & water
├── Advisories / emergency mode
├── Notifications
└── Profile & settings
    └── Offline & sync
```

### 4.3 BHW / Inspector

```text
BHW dashboard
├── Tasks & incidents
│   └── Ticket detail / timeline
├── Scan source QR
│   └── Source detail
│       └── Log a source test
├── Refilling stations
│   └── Inspect a station
├── Sanitation surveys
│   └── Sanitation survey
├── Health watch
├── Notifications
└── Profile & settings
```

### 4.4 Barangay Admin

```text
Barangay overview
├── Notifications
├── Map
├── Incidents
│   └── Incident detail / triage
├── Sources
│   └── Source detail / test history
├── Stations
│   └── Station detail / inspection history
├── Outages
├── Sanitation
├── Health & water
├── Reports / analytics
├── Users & approvals
└── Settings
```

### 4.5 Shared system screens

```text
Notifications (all roles)
Offline & sync (all roles)
Empty / loading / error / permission-denied states
```

---

## 5. Navigation model

### 5.1 Resident mobile

Five bottom-nav items, always visible on main screens:

| Item | Destination | Notes |
| --- | --- | --- |
| Home | Resident home | Default after login. |
| Pulse | Water pulse | Daily rating. |
| Report | Report a problem | Primary community action. |
| Alerts | Notification center | Badge shows unread count. |
| Profile | Profile & settings | Language, theme, sync, privacy, logout. |

Detail screens use a back arrow and may hide the bottom nav to protect vertical space.

### 5.2 BHW mobile

| Item | Destination | Notes |
| --- | --- | --- |
| Home | BHW dashboard | Today's tasks. |
| Tasks | Tasks & incidents | Assigned and unassigned queue. |
| Scan | Scan source QR | Fast field entry. |
| Alerts | Notification center | Assignments and system alerts. |
| Profile | Profile & settings | Offline queue and account. |

### 5.3 Admin desktop

A persistent left sidebar (240 px at 1440 px, 188 px in the wireframe preview) with:

**Operations:** Overview, Notifications, Map, Incidents, Sources, Stations, Outages,
Sanitation, Health, Reports.  
**Administration:** Users, Settings.

The top bar holds the page title, date-range/filter controls, notification bell and admin
avatar. On tablets the sidebar collapses to icons; on phones the admin console becomes a
stacked, scrollable layout with a menu button.

### 5.4 Authentication

No bottom nav. A single primary action per screen, a secondary escape route and a language
switcher on the welcome/login screens. The OTP screen always offers “Change number” and a
resend timer.

---

## 6. Wireframe design system

### 6.1 Frames and grid

| Token | Mobile | Desktop |
| --- | --- | --- |
| Frame | 390 × 844 | 1440 × 900 |
| Side margin | 16 px | 24 px content inset |
| Sidebar | — | 240 px |
| Content width | 358 px | 1152 px |
| Grid | 4 columns / 8 pt | 12 columns / 24 px gutter |
| Base spacing | 4 pt, with 8/12/16/24 steps | 4 pt, with 8/12/16/24 steps |
| Minimum tap | 48 × 48 px | 40 × 40 px |
| Input height | 44–48 px | 40–44 px |

### 6.2 Type scale (Figma text styles)

| Style | Size / line height | Use |
| --- | --- | --- |
| Display | 28 / 32 | Welcome headline |
| H1 | 24 / 28 | Screen title |
| H2 | 20 / 24 | Section title |
| H3 | 16 / 20 | Card title |
| Body | 14 / 20 | Main copy |
| Body strong | 14 / 20 | Emphasis |
| Caption | 12 / 16 | Metadata, helper text |
| Micro | 10 / 14 | Labels, badges, table headers |

Use Inter with system fallbacks. Do not use all-caps for sentences; reserve uppercase for
short labels and table headers.

### 6.3 Colour semantics

| Token | Hex | Use |
| --- | --- | --- |
| Water blue | `#0288D1` | Primary action, selected nav, links, focus |
| Blue tint | `#E6F4FB` | Selected card, info note |
| Ink | `#17202B` | Primary text and structure |
| Muted | `#667085` | Secondary text |
| Line | `#D5DCE5` | Borders and dividers |
| Safe | `#1E6B24` | Safe water, resolved, compliant |
| Caution | `#8A5300` | Caution, due soon, for improvement |
| Unsafe | `#B42318` | Unsafe, critical, overdue, destructive |
| Paper | `#FFFFFF` | Cards and sheets |
| Board | `#E9EDF3` | Wireframe canvas only |

Never rely on colour alone. Pair every status colour with a label and, where useful, an icon.

### 6.4 Core components

**Navigation:** AppBar, BottomNav, Sidebar, Tabs, Segmented control, Breadcrumb/back link.  
**Actions:** Button (primary, secondary, ghost, danger; small/medium/large; icon + label),
icon button, text link.  
**Inputs:** Text field, password field, phone field, select, textarea, search, checkbox, radio,
OTP boxes, photo upload, QR scanner, date/time picker.  
**Data display:** Card, stat tile, list row, table, badge, chip, progress bar, score ring,
timeline, stepper, map, chart, empty state, skeleton.  
**Feedback:** Info note, warning note, danger note, toast, inline validation, modal, bottom
sheet, offline banner, sync queue row.  
**Domain components:** Pulse option, source card, incident card, station card, advisory card,
SMS fallback card, checklist row, inspection score, health risk card.

### 6.5 Component states

Every interactive component needs: default, hover/focus (desktop), pressed, disabled, loading,
error and, where relevant, offline/queued. Every data screen needs: loading, empty, partial,
error and permission-denied.

---

## 7. Screen inventory

The visual board contains **41 frames**. “Device” means the primary wireframe size; mobile
screens are responsive and admin screens remain usable on a tablet.

| # | Screen | Role | Purpose | Primary action | Key states |
| --- | --- | --- | --- | --- | --- |
| 1 | Welcome / onboarding | Public | Explain the value and route new/returning users | Get started | First launch, signed-in redirect, language switch |
| 2 | Log in | Public | Password or OTP sign-in with demo shortcuts | Log in | Loading, invalid credentials, pending, offline |
| 3 | Create account | Public | Collect minimum profile and purok | Create account → OTP | Validation, duplicate mobile, staff approval |
| 4 | Verify OTP | Public | Confirm the mobile number | Verify | Wrong/expired code, resend timer, demo hint |
| 5 | Pending approval | Public | Set expectations for staff accounts | Back to login | Pending, approved redirect, rejected/suspended |
| 6 | Home | Resident | Daily command centre | Submit pulse | New user, emergency mode, offline, no reports |
| 7 | Water pulse / rate water | Resident | One-tap daily water signal | Submit pulse | Already rated, offline, validation, success |
| 8 | Purok map | Resident | Find sources, stations and problem areas | Open a pin | Loading, no pins, offline grid, filter empty |
| 9 | Report a problem | Resident | Capture incident with photo and location | Submit report | Validation, photo too large, queued, SMS fallback |
| 10 | My reports | Resident | Track all reports | Open timeline | Empty, filter, offline badge, no search results |
| 11 | Report detail / timeline | Resident | See status, evidence, updates and resolution | Confirm/reopen | New, assigned, resolved, reopened, photo viewer |
| 12 | Water sources | Resident | Browse source status and tests | Open source | Search, filters, empty, offline cache |
| 13 | Source detail | Resident | See test history and report a problem | Report problem | No tests, unsafe reason, offline, photo viewer |
| 14 | Refilling stations | Resident | Compare price, compliance and distance | Open station | List/map, empty, closed, price updated |
| 15 | Station detail | Resident | Check compliance and services | Call/report | Open/closed, no inspection, price changed |
| 16 | Outage board | Resident | See active outages, ETA and confirm status | Confirm still out | No outage, ETA changed, resolved, offline |
| 17 | Sanitation scorecard | Resident | Household sanitation status and next steps | Request inspection | No survey, due soon, overdue, staff notes hidden |
| 18 | Health & water | Resident | Privacy-safe purok risk and prevention | Find health center | No data, elevated risk, advisory, offline |
| 19 | Advisories / emergency mode | Resident | Read urgent notices and SMS fallback | Read advisory | Emergency, no advisories, expired, SMS |
| 20 | Notification center | Resident | Manage advisories, tickets and alerts | Open action | All read, unread, empty, grouped, SMS |
| 21 | Profile & settings | Resident | Identity, language, theme, sync, privacy | Change setting | Saved, sync failed, reset confirm, logout |
| 22 | BHW dashboard | BHW | Today's field work at a glance | Start next task | Offline, no tasks, pending sync, new assignment |
| 23 | Tasks & incidents | BHW | Work assigned/unassigned tickets | Open ticket | Assigned, unassigned, overdue, empty |
| 24 | Scan source QR | BHW | Open a source profile from its sticker | Scan QR | Permission, no camera, invalid QR, manual code |
| 25 | Log a source test | BHW | Record measurements and compute status | Save test | Validation, auto status, queued, photo optional |
| 26 | Inspect a refilling station | BHW | Score a station and capture evidence | Submit inspection | Pass/fail/NA, score preview, notes, offline |
| 27 | Sanitation survey | BHW | Capture household sanitation data | Save survey | New/edit, offline, score preview |
| 28 | Health watch | BHW | Log anonymised illness counts and see risk | Log weekly cases | No data, elevated risk, privacy, purok filter |
| 29 | Barangay overview | Admin | One-screen operational command centre | Triage priority item | Loading, no incidents, offline, empty range |
| 30 | Analytics & reports | Admin | Filtered KPIs, trends and export | Export CSV/PDF | No data, loading, export progress, empty filter |
| 31 | Incident queue | Admin | Triage, filter, assign and open tickets | Open ticket | Empty, overdue, assigned, resolved |
| 32 | Incident detail / triage | Admin | Verify, assign, update and resolve | Update/assign | Submitted → closed, reopened, SLA breach |
| 33 | Water sources | Admin | Manage source profiles, status and QR | Add/open source | No sources, unsafe, overdue, QR missing |
| 34 | Refilling stations | Admin | Track compliance and inspections | Add/inspect | Compliant, improvement, non-compliant, closed |
| 35 | Outage board | Admin | Post and update interruptions | Post/update outage | Active, resolved, ETA changed, no outage |
| 36 | Sanitation scorecards | Admin | Purok compliance and follow-up | Open/export | No surveys, overdue, compliant, export |
| 37 | Health correlation | Admin | Water–health risk by purok | Log cases | No data, elevated risk, filter, privacy |
| 38 | Users & approvals | Admin | Approve staff and manage roles | Approve/update | Pending, active, suspended, no results |
| 39 | Barangay settings | Admin | Thresholds, operations, SMS, retention | Save settings | Validation, saved, read-only, unsaved |
| 40 | Offline & sync | Shared | Show connection, queue and reconnect behaviour | Sync now | Online, offline, syncing, failed item, empty |
| 41 | Notification center · admin | Shared | Admin advisories, tickets, outages, system | Open action | Unread, all read, empty filter, new alert |

### Coverage notes

- Staff source and station detail screens reuse the resident detail layouts with added
  **Edit**, **Log test / Inspect** and **Generate QR** actions. They are documented in the
  admin table and the source/station rows rather than duplicated as separate frames.
- BHW notifications and profile reuse the shared notification center and profile pattern with
  BHW-specific links. Admin notifications are shown in frame 41.
- Rate water is the quick-sheet version of the water pulse; the wireframe combines them in
  frame 7 to avoid a duplicate frame.

---

## 8. Key screen layouts

### 8.1 Mobile shell anatomy

```text
┌──────────────────────────────────────┐
│ 9:41                        5G 100%  │  status bar (28)
├──────────────────────────────────────┤
│ W  Screen title              bell  JD│  app bar (54)
│    Barangay San Isidro               │
├──────────────────────────────────────┤
│                                      │
│  page content                        │  scroll region
│  cards, forms, lists, map, charts    │
│                                      │
├──────────────────────────────────────┤
│  Home   Pulse   Report   Alerts   Me │  bottom nav (56)
└──────────────────────────────────────┘
```

### 8.2 Resident home

```text
┌──────────────────────────────────────┐
│ W  WaterTrack                bell  JD│
├──────────────────────────────────────┤
│ Good morning, Juan             [P1]  │
│ ┌──────────────────────────────────┐ │
│ │ EMERGENCY  2h ago                │ │
│ │ Flood advisory: store safe water │ │
│ │ Read advisory →                  │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ How is your water today?         │ │
│ │ [Clear] [Cloudy] [Taste] [None]  │ │
│ └──────────────────────────────────┘ │
│ QUICK ACTIONS                        │
│ [Report] [Map] [Sources] [Outages]   │
│ TODAY IN YOUR PUROK                  │
│ Safe sources 3/4     Open reports 2  │
│ ┌──────────────────────────────────┐ │
│ │ Recent reports          View all │ │
│ │ Leaking pipe       In progress   │ │
│ └──────────────────────────────────┘ │
├──────────────────────────────────────┤
│ Home  Pulse  Report  Alerts  Profile │
└──────────────────────────────────────┘
```

### 8.3 Incident report and timeline

```text
Report                              Detail
┌──────────────────────────┐        ┌──────────────────────────┐
│ What happened?           │        │ Leaking pipe    [In prog]│
│ [Leak] [No water]        │        │ Submitted—Verified—      │
│ [Dirty] [Broken source]  │        │ Assigned—Resolved        │
│ [Drainage] [Septic]      │        │ Category / urgency       │
│ Urgency: Low Med Hi Crit │        │ Assigned BHW / date      │
│ Where? [auto + purok]    │        │ Description + photos     │
│ Describe...              │        │ Timeline + audit         │
│ [photo] [photo] [+ add]  │        │ [Confirm resolved]       │
│ Contact: App / SMS       │        │ [Still not fixed]        │
│ [Submit report]          │        └──────────────────────────┘
│ SMS fallback card        │
└──────────────────────────┘
```

### 8.4 BHW source test

```text
┌──────────────────────────────────────┐
│ ←  Log source test        [Safe]     │
│ Mabini Deep Well · Purok 1           │
│ pH [7.2]      Turbidity [1.2 NTU]    │
│ Chlorine [0.5] H₂S [Pass]            │
│ Bacteria [Negative] Date [Today]     │
│ ┌──────────────────────────────────┐ │
│ │ Computed status: SAFE            │ │
│ │ All parameters inside thresholds │ │
│ └──────────────────────────────────┘ │
│ Field note [......................]  │
│ [photo] [+ add photo]                │
│ [Save test]                          │
│ Offline? Saved locally and queued.   │
└──────────────────────────────────────┘
```

### 8.5 Admin overview

```text
┌──────────┬──────────────────────────────────────────────┐
│ W        │ Barangay overview        [30 days] [Export]  │
│ Overview │ [search] [All puroks] [P1] [P2] [Refresh]    │
│ Notifs 4 │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │
│ Map      │ │12 open │ │2 unsafe│ │1 outage│ │84% san.│ │
│ Incidents│ └────────┘ └────────┘ └────────┘ └────────┘ │
│ Sources  │ ┌────────────────────┐ ┌───────────────────┐ │
│ Stations │ │ pulse trend chart  │ │ purok risk map    │ │
│ Outages  │ └────────────────────┘ └───────────────────┘ │
│ Sanitat. │ ┌──────────────────────────┐ ┌──────────────┐ │
│ Health   │ │ priority incidents table │ │ health risk  │ │
│ Reports  │ └──────────────────────────┘ └──────────────┘ │
│ Users    │                                              │
│ Settings │                                              │
└──────────┴──────────────────────────────────────────────┘
```

### 8.6 Offline and sync

```text
┌──────────────────────────────────────┐
│ ←  Offline & sync                    │
│ ┌──────────────────────────────────┐ │
│ │ You are online       [Online]    │ │
│ │ 2 items waiting      Sync now →  │ │
│ │ [progress 35%]                   │ │
│ │ Last sync: today, 9:12 AM        │ │
│ └──────────────────────────────────┘ │
│ [Pending 2] [Last sync 9:12 AM]      │
│ QUEUE                                │
│ + Incident report      [Pending]     │
│ ✎ Incident update      [Pending]     │
│ RECENT                               │
│ ✓ Water pulse synced   [Done]        │
│ ✓ Survey synced        [Done]        │
│ [Sync now]                           │
│ No connection? Text the hotline.     │
└──────────────────────────────────────┘
```

---

## 9. Key interaction flows

### 9.1 Login and role routing

1. Welcome → **Get started** → Register, or **Log in**.
2. Login accepts mobile/email + password, or OTP.
3. OTP screen shows a 6-box input, resend timer and “Change number”.
4. On success, route by role: resident `/resident`, BHW `/bhw`, admin `/admin`.
5. A pending BHW lands on the pending screen; an approved BHW can enter the dashboard.
6. If a session exists, the welcome screen redirects to the role home.

**Rules:** error messages name the field and the fix; never reveal whether an account exists;
demo shortcuts are clearly labelled as demo-only.

### 9.2 Water pulse

1. Resident taps a pulse option (Clear / Cloudy / Bad taste or smell / No supply).
2. Optional note; optional photo in the quick-rate sheet.
3. Submit → local save → success toast → “Last pulse” updates.
4. If offline, the pulse is queued and the home card shows a queued badge.
5. Three problem pulses in the same purok within 6 hours trigger a probable-incident alert
   for the BHW/admin (system rule, not a resident-facing message).

**Rules:** one pulse per household per day; the resident’s name is not shown on the public map.

### 9.3 Incident lifecycle

```text
submitted → verified → assigned → in progress → resolved → closed
                                      └────────→ reopened
```

1. Resident completes category, urgency, location, description, photo and contact preference.
2. Submit creates a ticket (`WT-YYYY-000000`) and a timeline event.
3. Admin/BHW verifies, assigns the purok BHW, adds remarks and changes status.
4. Resident receives an in-app notification at each meaningful change.
5. Resident confirms **Resolved** → closed, or **Still not fixed** → reopened.
6. Every status change, assignment, remark and confirmation is written to the audit timeline.

**Rules:** staff-only contact details are hidden from public views and exports; a resolved
ticket auto-closes after the configured number of days if the resident does not respond.

### 9.4 Source test

1. BHW scans the QR or opens the source from the purok list.
2. Enters pH, turbidity, chlorine, H₂S and bacteria results.
3. The app computes status against barangay thresholds and shows the reason.
4. Optional note and photo; save.
5. Offline: save locally, update the local status immediately, queue the sync.
6. A failing test updates the source status and notifies active residents in that purok.

**Rules:** show the threshold next to each field; never hide an unsafe result behind a colour
alone; a failed test must state what to do next.

### 9.5 Station inspection

1. BHW opens the station from the list or a QR code.
2. Marks each checklist item Pass / Fail / N/A.
3. Score preview updates live (90% compliant, 75–89% for improvement, below 75% non-compliant).
4. Adds a note and evidence photo; submits.
5. Admin is notified when follow-up is required.

### 9.6 Outage board

1. Admin posts an outage with affected puroks, reason, start time and ETA.
2. Residents see the active card and can confirm **Still no water** or **Water is back**.
3. Repeated “still no water” confirmations prompt the admin to update the ETA.
4. A majority “water back” (or admin action) restores the outage and moves it to history.

### 9.7 Sanitation survey and scorecard

1. BHW opens a household from the survey queue.
2. Records toilet type, water source, handwashing, waste disposal and desludging data.
3. Score preview and follow-up note; save.
4. Resident sees only their household score, next actions and desludging date.
5. Admin sees purok compliance, overdue households and exportable aggregates.

### 9.8 Notifications

- Bell badge shows unread count.
- Filters: All / Unread / type (advisory, ticket, outage, source, system).
- Grouped by Today and Earlier.
- Actions: open the related record, mark read/unread, mark all read.
- Resident and BHW receive role-appropriate notifications; admin receives critical incidents,
  auto-detected pulse alerts, staff requests and system notices.
- SMS fallback is always available when there is no data connection.

### 9.9 Offline sync

1. Network provider detects offline.
2. Writes are saved to the local outbox with a timestamp and entity type.
3. UI shows a queued badge and the **Offline & sync** screen shows pending items.
4. On reconnect, replay in order; show progress; keep failed items with a retry action.
5. Conflicts resolve server-side by last-write-wins for profile-like data and append-only
   events for tests, surveys and ticket updates.

### 9.10 SMS fallback

- Every critical flow shows a dashed SMS card with the barangay hotline.
- Tapping opens the phone’s SMS composer with a prefilled message containing the purok and
  problem category.
- No SMS gateway is required for the fallback; it uses the device’s `sms:` link.
- The card is shown on report, advisories, notifications, sync and profile screens.

---

## 10. Forms and validation

| Form | Required | Validation | Offline |
| --- | --- | --- | --- |
| Login | Identifier, password | Non-empty; generic error; rate-limit message | Disabled submit with offline note |
| Register | Name, mobile, purok, password, consent | PH mobile format; password ≥ 8; duplicate check | Not available offline |
| OTP | 6 digits | Numeric; expiry; resend timer | Not available offline |
| Water pulse | One option | One selection; optional note ≤ 280 chars | Queued |
| Report | Category, urgency, location, description, consent | Description ≥ 10 chars; photo ≤ 5 MB after compression | Queued |
| Source test | pH, turbidity, chlorine, H₂S, bacteria | Numeric ranges; required result; warning outside threshold | Queued |
| Station inspection | All checklist items | Pass/Fail/NA per item; note required for any fail | Queued |
| Sanitation survey | Toilet, water, handwashing, waste | Required selects; score preview | Queued |
| Health cases | Purok, age band, sex, count, week | Count ≥ 0; no names/addresses; privacy acknowledgement | Queued |
| Outage | Puroks, reason, start, ETA, message | At least one purok; ETA after start | Admin only, online preferred |
| Settings | Thresholds, intervals, hotline, retention | Numeric ranges; cross-field pH min < max; hotline format | Admin only |

**Error pattern:** inline message under the field, red border, plain-language fix, focus moves
to the first error. A summary banner appears at the top of long forms.

---

## 11. Screen states

| State | What the user sees | Rule |
| --- | --- | --- |
| Loading | Skeleton cards or a labelled spinner | Keep the page shell and nav visible. |
| Empty | Icon, short title, one sentence, primary action | Never show a blank screen. |
| Partial | Available data + a “some data unavailable” note | Do not hide the whole page for one failed widget. |
| Error | Plain-language message, retry, hotline/SMS fallback | No stack traces or error codes alone. |
| Offline | Amber/grey banner, queued badge, sync link | Writes still work; reads use cache. |
| Permission denied | Role explanation and a safe route back | Never show a broken admin control to a resident. |
| Success | Toast + updated local state | No full-page reload. |
| Destructive | Confirmation modal with the exact consequence | Require a second action. |

---

## 12. Responsive behaviour and low-end support

| Width | Behaviour |
| --- | --- |
| 360–430 px | One column; 16 px margins; bottom nav; 48 px taps; charts simplify. |
| 431–767 px | One column with wider cards; bottom nav; two-column stat rows. |
| 768–1023 px | Admin sidebar collapses to icons; tables become horizontally scrollable; bottom nav remains for resident/BHW. |
| 1024–1439 px | Admin sidebar 240 px; 12-column content; tables full width. |
| 1440 px+ | Max content 1440 px; centred; no stretched cards. |

**Low-end Android:** compress photos before upload, lazy-load maps/charts, avoid heavy
animation, use system fonts as fallback, keep the first route small, and make every critical
action available offline. The wireframe board itself is dependency-free HTML/CSS/JS.

---

## 13. Accessibility and content

- Minimum 48 × 48 px tap targets on mobile; 44 px inputs.
- Visible focus ring: 2 px water blue with 2 px offset.
- Do not use colour alone for status; pair with text and icon.
- Form labels are always visible; placeholders are examples, not labels.
- Support 200% text zoom without clipping critical actions.
- Use `aria-live` for toasts, sync status and validation summaries.
- Charts need a text summary and a table alternative for screen readers.
- Use plain language: “Water is unsafe” not “potable water compliance failure”.
- Prefer active voice and a next step: “Boil water for 1 minute” / “Report the leak”.
- Keep sentences short. Translate meaning, not word-for-word, into Filipino and Cebuano.
- Never shame a household. Sanitation copy is supportive: “Next step”, “Due soon”, “Ask for help”.

---

## 14. Privacy and security in the UI

- Residents see purok-level health risk only; no individual illness records, names or addresses.
- Staff-only contact details and household codes are visually marked and excluded from exports.
- Health forms explicitly say “counts only” and show a privacy acknowledgement.
- Role badges are visible in the profile and admin user table.
- Session timeout and logout are always reachable from profile.
- Offline storage is explained in plain language; “Reset demo data” requires confirmation.
- No PII in URLs. Use opaque IDs for records.
- Export dialogs state exactly what is included and what is redacted.

---

## 15. Figma recreation guide

### 15.0 Ready-made Figma generator

A local Figma Desktop plugin already generates the high-fidelity file from the
same screen data as this brief:

- Plugin: [`../figma-plugin/manifest.json`](../figma-plugin/manifest.json)
- Preview: [`./figma-preview/index.html`](./figma-preview/index.html)
- Instructions: [`../figma-plugin/README.md`](../figma-plugin/README.md)

It creates 5 pages, 41 editable frames, local colour and text styles, and native
components for buttons, badges, chips, inputs, cards, nav items, stat cards and
toggles. All 41 screens sit on one organized **All screens** board, grouped by
role into collapsible `Section · …` frames. Screen copy is recreated as native
Figma text layers, while shapes and icons remain editable vectors. The sections
below document the design decisions the generator applies, plus the optional
Prototype and Handoff pages a designer may add for review.

### 15.1 Pages

1. **Cover** — project name, version, date, review status.
2. **Foundations** — colour styles, text styles, spacing, grid, icon set.
3. **Components** — buttons, inputs, nav, cards, tables, badges, charts, map, states.
4. **All screens** — all 41 frames grouped by role: Public & auth (1–5),
   Resident (6–21), BHW (22–28), Admin (29–39), Shared (40–41).
5. **Screen index** — IDs, devices, role sections, key flows and file structure.
6. **Prototype** — optional; clickable resident report, BHW test and admin triage flows.
7. **Handoff** — optional; annotations, redlines, export notes.

### 15.2 Frames

- Mobile: `390 × 844`, clip content, 16 px side margins, 8 pt spacing.
- Desktop: `1440 × 900`, 240 px sidebar, 1152 px content, 24 px gutters.
- Use a 4-column mobile grid and a 12-column desktop grid inside each frame.
- On the single All screens board, the generator uses 6 mobile columns and 2 desktop
  columns, with 80 px gaps and role section headers.
- Name frames `Role / Screen / State` (e.g. `Resident / Report / Default`). The generator
  uses `screen-id · title` instead so every frame is searchable by its route ID.

### 15.3 Styles

Create colour styles for Water blue, Blue tint, Ink, Muted, Line, Safe, Caution, Unsafe, Paper
and Board. Create text styles for Display, H1, H2, H3, Body, Body strong, Caption and Micro.
Use effects sparingly: one soft card shadow, no heavy gradients.

### 15.4 Components and variants

| Component | Variants |
| --- | --- |
| Button | Primary, Secondary, Ghost, Danger × Small, Medium, Large × Default, Hover, Disabled, Loading |
| Input | Text, Password, Phone, Search, Select, Textarea × Default, Focus, Error, Disabled |
| Badge | Neutral, Info, Safe, Caution, Danger, Dark |
| Card | Default, Soft, Accent, Safe, Caution, Danger |
| Nav item | Default, Active, Badge |
| Table row | Default, Hover, Selected, Empty |
| State | Loading, Empty, Error, Offline, Permission denied |
| Domain | Pulse option, Source card, Incident card, Station card, Advisory card, SMS card |

Use auto layout everywhere. Set min heights rather than fixed heights for text containers.
Use component properties for labels, icons and status.

### 15.5 Prototype links

- Resident: Welcome → Login → Home → Pulse → Report → My reports → Report detail.
- BHW: Dashboard → Tasks → Scan → Source test → Offline sync.
- Admin: Overview → Incidents → Incident detail → Assign → Reports → Settings.
- Add a “role switch” prototype starting point for review sessions.

### 15.6 Handoff notes

- Mark every staff-only element with a red annotation.
- Mark every offline-capable action with an amber annotation.
- Include the empty/loading/error variants next to each main frame.
- Export a PDF review packet from the HTML board or from Figma.

---

## 16. Review checklist

- [ ] Every role can complete its primary journey without a dead end.
- [ ] Every screen has one primary action and a clear back path.
- [ ] Every form has validation, error, offline and success states.
- [ ] Every list/table has search, filter, empty and pagination/“load more”.
- [ ] Every destructive action has a confirmation.
- [ ] Every staff-only field is marked and excluded from exports.
- [ ] Health data is anonymised and explained in plain language.
- [ ] Mobile taps are ≥ 48 px; text is readable at 200% zoom.
- [ ] English, Filipino and Cebuano copy is reviewed by a native speaker.
- [ ] The Figma file uses the same frame sizes, styles and component names as this brief.
- [ ] The offline sync and SMS fallback are visible in the prototype.

---

## Appendix — demo context

The wireframes use the seeded barangay **San Isidro, Los Baños, Laguna** (14.1691, 121.2411)
with puroks P1 Mabini, P2 Rizal, P3 Bonifacio, P4 Del Pilar and P5 Malinis.

Demo accounts (password `WaterTrack123!`): `admin@watertrack.ph`, `bhw1..5@watertrack.ph`,
`resident1..15@watertrack.ph`. Demo OTP: `123456`. Pending BHW: `bhw6@watertrack.ph`
(Liza Mercado, P2).
