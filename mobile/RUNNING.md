# WaterTrack Mobile — Run & Test Guide

This folder is the React Native / Expo version of WaterTrack. It uses Expo SDK 58, Expo Router, and local demo data stored on the device with AsyncStorage. No `.env` file or Supabase connection is needed.

---

## 1. Prerequisites

- Node.js 20 LTS or newer
- npm
- The **Expo Go** app on a physical Android or iOS phone
- Phone and computer connected to the same Wi-Fi network

> Expo Go must support SDK 58. If Expo Go reports an SDK mismatch, update Expo Go from the App Store / Play Store.

---

## 2. Install

Open PowerShell and run:

```powershell
cd D:\TRICODYN\mobile
npm install
```

A clean `npm install` works; `--legacy-peer-deps` is not required because `package.json` pins the compatible `react-dom` version.

---

## 3. Start the app

```powershell
npm start
```

or:

```powershell
npx expo start
```

Then:

1. **Android:** open Expo Go and scan the QR code shown in the terminal.
2. **iOS:** open the Camera app, scan the QR code, and tap the Expo banner.

If the phone cannot reach the computer over Wi-Fi:

```powershell
npm run start:tunnel
```

If you change native/config files or see stale cache errors:

```powershell
npm run start:clear
```

---

## 4. Demo accounts

All demo accounts use the same password:

```text
WaterTrack123!
```

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@watertrack.ph` | Full barangay dashboard, users, reports, settings |
| BHW / Purok 1 | `bhw1@watertrack.ph` | Tasks, source testing, station inspection |
| BHW / Purok 2 | `bhw2@watertrack.ph` | Same BHW tools, Purok 2 data |
| BHW / Purok 3 | `bhw3@watertrack.ph` | Same BHW tools, Purok 3 data |
| BHW / Purok 4 | `bhw4@watertrack.ph` | Same BHW tools, Purok 4 data |
| BHW / Purok 5 | `bhw5@watertrack.ph` | Same BHW tools, Purok 5 data |
| BHW (pending) | `bhw6@watertrack.ph` | Use to test the pending-approval screen |
| Resident | `resident1@watertrack.ph` | Use for resident home, reports, ratings, map |
| Residents | `resident2@watertrack.ph` … `resident15@watertrack.ph` | Additional resident accounts |

Other demo values:

```text
OTP: 123456
```

Registration creates a resident account pending admin approval. Admins can add active BHW/admin staff from **Users & approvals**.

---

## 5. Recommended test flow

### A. Resident flow

1. Sign in as `resident1@watertrack.ph`.
2. On **Home**, check the daily water pulse, advisories, outage card, and quick actions.
3. Tap **Rate water**, choose a rating, add a note/photo if desired, and save.
4. Tap **Report**, choose a category and urgency, attach a photo, use **Use my location**, and submit.
5. Open the created report from **My reports** and add a comment.
6. Open **Map**, select a purok, and open the purok map.
7. Open **Alerts** and read an advisory/notification.
8. Open **Profile** and test:
   - Edit profile
   - Light / dark / system theme
   - English / Filipino / Cebuano language
   - Reset demo data

### B. BHW flow

1. Sign out and sign in as `bhw1@watertrack.ph`.
2. Open **Dashboard** and check assigned tasks, due source tests, and purok status.
3. Open **Tasks** and complete an assigned task.
4. Open **Scan**:
   - Scan a source QR code, or
   - Enter a demo source code such as `WS-P1-01` or `WS-P1-02`.
5. Log a source test with valid numbers and save it. The source status should update.
6. Open **Sources**, choose a source, and verify the QR code/detail page.
7. Open a refilling station and run an inspection.
8. Run a sanitation survey for a purok.
9. Add a health case from the health watch screen.
10. Test offline mode:
    - Turn on airplane mode.
    - Submit a rating, report, or field record.
    - Confirm the offline banner appears.
    - Open **Offline & sync**, then turn airplane mode off and tap **Sync now**.

### C. Admin flow

1. Sign out and sign in as `admin@watertrack.ph`.
2. Check the dashboard stats, incident trend, and quick actions.
3. Open **Incidents**, update an incident status, and add a response note.
4. Open **Reports** and generate a CSV and PDF. Use the system share sheet to save/send them.
5. Open **Users**:
   - Approve pending `bhw6@watertrack.ph`.
   - Suspend and reactivate a user.
   - Add a new BHW or admin staff account.
6. Open **System settings**:
   - Edit barangay identity and water thresholds.
   - Publish an advisory.
   - Post an outage.
7. Sign out and sign in as `bhw6@watertrack.ph` to confirm the approval changed the account from pending to active.

### D. QR scanning

Source detail pages show a QR code. The BHW **Scan** tab reads it with `expo-camera`.

If the camera is unavailable, use the manual entry field with:

```text
WS-P1-01
WS-P2-01
```

QR payloads look like:

```text
WT1:WS-P1-01-1000
```

---

## 6. Quality checks

Run these before sharing the build:

```powershell
npm run typecheck
npm run lint
npm run doctor
npm run export:android
```

Expected result:

- `typecheck` exits with no errors
- `lint` exits with no errors or warnings
- `doctor` reports `20/20 checks passed`
- `export:android` finishes with `Android Bundled ...`

---

## 7. Troubleshooting

### Expo Go says the project is for a different SDK

Update Expo Go. The app targets Expo SDK 58.

### QR code cannot connect

- Make sure phone and computer are on the same Wi-Fi.
- Allow Node/Expo through Windows Firewall.
- Try `npm run start:tunnel`.
- Disable VPNs that block LAN discovery.

### App shows old data after a code change

```powershell
npm run start:clear
```

Then reopen the project in Expo Go.

### Camera or location permission was denied

Open the phone's Settings → Expo Go → Permissions, allow Camera/Location, then reopen the app. Camera and location are also requested in-app when first used.

### Demo data looks broken

Use **Profile → Reset demo data**. This restores the seeded users, sources, incidents, advisories, and settings.

### Dependencies look inconsistent

```powershell
npx expo install --check
npx expo install --fix
```

Do not install native modules with plain `npm install`; use `npx expo install` so Expo picks SDK-compatible versions.

---

## 8. Project structure

```text
mobile/
  src/
    app/                 Expo Router routes and role guards
    components/
      auth/              Authentication layout
      ui/                Reusable buttons, cards, inputs, modals, charts, QR, etc.
    data/                Types, seed data, selectors, AsyncStorage-backed store
    i18n/                English / Filipino / Cebuano translations
    screens/
      admin/             Admin dashboard, incidents, reports, users, settings
      auth/              Welcome, login, register, OTP, forgot password
      bhw/               BHW dashboard, tasks, scanning, source tests, inspections
      resident/          Resident home, report, my reports, map
      shared/            Ratings, advisories, outages, notifications, profile, sync, etc.
    theme/               Light/dark theme tokens
    utils/               Formatting, labels, constants, exports, navigation
  app.json               Expo configuration
  package.json           SDK 58 dependencies and scripts
```

The app starts at `src/app/index.tsx`, which redirects users based on authentication and role:

- Signed out → welcome/login
- Pending/suspended → pending screen
- Resident → resident tabs
- BHW → BHW tabs
- Admin → admin tabs
- Active users can also open shared stack screens
