# WaterTrack · Figma Design

## Purpose

This folder recreates the current WaterTrack Expo Go mobile app as a Figma-ready UI/UX design package. The Expo project at `D:/TRICODYN/mobile` is the source of truth for these screens.

## What is preserved

- The exact light and dark color palettes from `src/theme/colors.ts`.
- The type scale from `src/components/ui/AppText.tsx`.
- The component geometry for cards, buttons, inputs, badges, chips, headers, and tab bars.
- The existing role structure: Resident, BHW, Admin, Auth, and Shared.
- The role-aware tab bars: Resident Home · Explore · My Reports · Report · Profile; BHW Home · Explore · Tasks · Scan · Profile; Admin Overview · Explore · Incidents · Reports · Users · More.
- The shared Explore screen and the two-step report flow (form → review → success).
- The existing demo data language, including purok names, source names, incident ticket numbers, advisories, and station names.

## Screen count

| Group | Screens |
| --- | ---: |
| Auth | 6 |
| Resident | 8 |
| BHW | 6 |
| Admin | 6 |
| Shared | 18 |
| **Total** | **44** |

Each screen has a **light**, **dark**, and **wireframe** version. The high-fidelity frames are in `03_Screens/Light` and `03_Screens/Dark`; the wireframes are in `../Wireframe V2/01_Wireframes`.

## Fidelity notes

- Frames are **390 × 844** to match the mobile viewport used by the Expo app.
- Long screens are represented as their visible viewport; the Expo app scrolls the remaining content.
- Icons are embedded as vector paths generated from the exact Ionicons glyphs used by the app, so they render without installing a font. The TTF and glyph map are still included for reference and future editing.
- Text uses **Inter** in the Figma files as a cross-platform stand-in for the platform system font. The app itself still uses the system font.
- The design is static; navigation is documented as flow diagrams and a screen map, not as a clickable Figma prototype.

## Recommended review order

1. `07_Review/index.html` — browser gallery of every screen.
2. `07_Review/00_Cover.svg` — cover/presentation frame.
3. `03_Screens/Light` — high-fidelity light screens.
4. `03_Screens/Dark` — high-fidelity dark screens.
5. `02_Components` — component library.
6. `04_Flows` — navigation flows.
7. `06_Figma_Plugin` — one-click Figma importer.
