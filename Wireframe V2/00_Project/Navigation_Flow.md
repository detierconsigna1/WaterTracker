# Navigation map

The Expo app uses Expo Router with protected route groups. The root `Stack.Protected` guard redirects each role to its home screen and sends unauthenticated users to the auth group.

## Auth

```mermaid
flowchart TD
  A[Welcome] --> B[Login]
  A --> C[Register]
  C --> D[OTP verification]
  D --> E[Pending approval]
  B --> F{Active user?}
  F -->|Resident| G[Resident tabs]
  F -->|BHW| H[BHW tabs]
  F -->|Admin| I[Admin tabs]
  E -->|Approved| G
  E -->|Approved BHW| H
```

## Resident tabs

```mermaid
flowchart TD
  H[Home] --> EX[Explore]
  H --> MR[My Reports]
  H --> R[Report]
  H --> A[Alerts · header bell]
  H --> P[Profile]
  H --> M[Purok map]
  EX --> ID[Incident detail]
  EX --> SD[Source detail]
  EX --> ST[Station detail]
  EX --> ADV[Advisories]
  EX --> OUT[Outage board]
  MR --> ID
  R --> RV[Review report · step 2 of 2]
  RV --> SU[Report success]
  SU --> ID
  SU --> H
  M --> SD
  M --> ST
  A --> ADV
  A --> OUT
  A --> SY[Sync center]
```

The resident tab bar is **Home · Explore · My Reports · Report · Profile**. Alerts is a stack screen reached from the header bell.

## BHW tabs

```mermaid
flowchart TD
  D[Home] --> EX[Explore]
  D --> T[My tasks]
  D --> S[Scan source QR]
  D --> P[Profile]
  D --> W[Water sources]
  D --> SA[Sanitation]
  D --> HW[Health watch]
  EX --> ID[Incident detail]
  EX --> SD[Source detail]
  EX --> STN[Station detail]
  EX --> ADV[Advisories]
  T --> ID
  S --> ST[Source test]
  S --> SD
  W --> SD
  SA --> SS[Sanitation survey]
  HW --> HC[Health case]
  SD --> STN
  STN --> SI[Station inspection]
  SI --> SY[Sync center]
  P --> SY
```

The BHW tab bar is **Home · Explore · Tasks · Scan · Profile**. BHW alerts is a stack screen reached from the header bell.

## Admin tabs

```mermaid
flowchart TD
  D[Overview] --> EX[Explore]
  D --> I[Incidents]
  D --> R[Reports]
  D --> U[Users]
  D --> M[More]
  D --> S[Sources]
  EX --> ID[Incident detail]
  EX --> SD[Source detail]
  EX --> ADV[Advisories]
  EX --> OUT[Outage board]
  EX --> PE[People]
  I --> ID
  R --> PDF[Summary PDF]
  U --> AS[Add staff]
  M --> SET[Barangay settings]
  S --> SD
  SET --> ADV
  SET --> OUT
  SET --> SAN[Sanitation]
  SET --> HW[Health watch]
```

The admin tab bar is **Overview · Explore · Incidents · Reports · Users · More**.

## Explore and report

**Explore** is one shared `ExploreScreen` rendered by three thin role routes. It uses the same search bar, category chips, grouped results, and empty state for every role; selectors scope the data to the signed-in resident, BHW purok, or the whole barangay for admins. The flow is: role home → Explore → search/chips → grouped results (Reports, Tasks, Water sources, Stations, Advisories, Outages, People) → role-appropriate detail screen.

**Report** is a resident-only two-step flow inside `ReportIncidentScreen`: form (photo, GPS, landmark, title, description) → review & confirm → `submitIncident` → shared `ReportSuccessScreen` with the generated ticket number. The success screen links to the incident detail and back to Home.

## Shared routes

The shared route group is reachable from multiple roles:

- Explore
- Rate water
- My reports (hidden resident route)
- Report success
- Incident detail
- Notifications
- Water sources
- Source detail
- Refilling stations
- Station detail
- Outage board
- Sanitation
- Sanitation survey
- Health watch
- Advisories
- Sync center
- Purok map
- Admin settings
- Source test
- Station inspection

SVG versions of these flows are in `04_Flows`. The Wireframe V2 folder contains the same flows in `02_Flows`.
