# WaterTrack · Figma Design

This folder is the Figma-ready UI/UX package for the WaterTrack Expo Go application. It mirrors the current app, including the resident Home dashboard, report management, authentication, and shared detail screens.

## Quick start

### Option A — Import the SVGs directly

1. Open Figma.
2. Create a new design file named **WaterTrack Mobile**.
3. Drag the files from `03_Screens/Light` into the canvas. Figma imports each SVG as an editable frame.
4. Repeat for `03_Screens/Dark`.
5. Drag `02_Components/Component_Library_Light.svg` and `Component_Library_Dark.svg` onto a separate page.
6. Drag the files from `04_Flows` onto a `Flows` page.
7. Icons are embedded as vector paths, so no font installation is needed. The TTF in `05_Assets/Fonts` is included for reference and future icon edits.

### Option B — Use the included Figma plugin (recommended)

1. Open Figma desktop.
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select `06_Figma_Plugin/manifest.json`.
4. Run **WaterTrack Design Importer** from **Plugins → Development**.
5. The plugin creates pages for light screens, dark screens, wireframes, components, flows, and the cover, and places every frame in a grid.

The plugin embeds the SVGs, so it does not need access to this folder at runtime.

### Option C — Review in the browser

Open `07_Review/index.html` in a browser. Every screen is displayed in a responsive gallery with links to the SVG source.

## Folder structure

```text
Figma Design/
  00_Project/        Project overview, screen inventory, navigation map, manifest
  01_Tokens/         Color/type/spacing JSON and typography guide
  02_Components/     Light + dark component library and component specs
  03_Screens/
    Light/           44 high-fidelity light screens
    Dark/            44 high-fidelity dark screens
  04_Flows/          Auth, resident, BHW, admin, explore, report, and shared navigation flows
  05_Assets/
    App Assets/      App icon, splash, Android adaptive icons, favicon
    Fonts/           Ionicons.ttf, glyph map, and vector path data
    Icons/           Ionicons icon inventory sheet
  06_Figma_Plugin/   One-click Figma importer
  07_Review/         Cover and browser gallery
```

## Screen coverage

- **Auth:** Welcome, Login, Register, OTP, Forgot Password, Pending Approval
- **Resident:** Home, Explore, My Reports, Report (form + review), Alerts, Profile, Explore empty
- **BHW:** Home, Explore, Tasks, Scan QR, Alerts, Profile
- **Admin:** Overview, Explore, Incidents, Reports, Users, More
- **Shared:** Report Success, Rate Water, Incident Detail, Notifications, Water Sources, Source Detail, Refilling Stations, Station Detail, Outage Board, Sanitation, Sanitation Survey, Health Watch, Advisories, Sync Center, Purok Map, Admin Settings, Source Test, Station Inspection

Total: **44 unique screens**, each in **light**, **dark**, and **wireframe**.

## Navigation model

- **Resident:** Home · Explore · My Reports · Report · Profile. Alerts is a stack screen reached from the header bell.
- **BHW:** Home · Explore · Tasks · Scan · Profile. BHW alerts is a stack screen reached from the header bell.
- **Admin:** Overview · Explore · Incidents · Reports · Users · More.
- **Shared:** Explore is one screen imported by three role routes and scoped by selectors. Report review is the second step inside the resident report screen; report success is a shared route.

## Frame standard

- Size: **390 × 844**
- Status bar: 47 px
- Header: 64 px
- Content: 16 px padding, 16 px gap
- Tab bar: 83 px
- Cards: 16 px radius
- Buttons: 12 px radius

## Fonts

- Body text: **Inter** in the Figma files; the app uses the platform system font.
- Icons: **Ionicons** glyphs converted to vector paths. The TTF and glyph map are included for reference.
- Mono: Menlo / Consolas for QR tokens and technical codes.

## Important note about .fig files

Figma does not expose a public offline writer for its native `.fig` binary. This package therefore ships **SVG design files** (importable as editable Figma frames) plus a **Figma plugin** that builds the pages automatically. After import, save the file in Figma as `.fig` if you need the native binary.

## Flows

- Auth & onboarding flow — `04_Flows/Auth_Flow.svg`
- Resident flow — `04_Flows/Resident_Flow.svg`
- BHW flow — `04_Flows/BHW_Flow.svg`
- Admin flow — `04_Flows/Admin_Flow.svg`
- Explore & search flow — `04_Flows/Explore_Flow.svg`
- Report submission flow — `04_Flows/Report_Flow.svg`
- Shared screen map — `04_Flows/Shared_Screens_Flow.svg`

## Preservation statement

The app and this design package were updated together to match the implemented Expo app: the role-aware tab bars (Resident 5, BHW 5, Admin 6), the shared Explore screen with grouped results and an empty state, the resident report form → review → success flow, the refreshed Home dashboards with activity stat strips and quick actions, and the Profile/More appearance, language, notification, and Help & support sections. Colors, shared components, demo data, and existing stack screens are preserved. Alerts remain available from the header bell even though they are no longer tabs.
