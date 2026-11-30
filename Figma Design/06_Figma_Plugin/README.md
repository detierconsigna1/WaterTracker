# WaterTrack Design Importer · Figma plugin

This development plugin builds the complete WaterTrack design inside Figma from embedded SVG frames.

## Install

1. Open **Figma desktop** (development plugins are not installed from the browser).
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select `manifest.json` from this folder.
4. Run **Plugins → Development → WaterTrack Design Importer**.

## What it creates

- **WaterTrack · Cover**
- **WaterTrack · Light Screens** — 44 frames in a 4-column grid
- **WaterTrack · Dark Screens** — 44 frames
- **WaterTrack · Wireframes** — 44 grayscale frames
- **WaterTrack · Components** — light/dark component sheets and icon inventory
- **WaterTrack · Flows** — 7 navigation flow diagrams

Each frame is named after its screen and placed with a label above it.

## Fonts

Icons are embedded in the imported SVG frames as vector paths, so the plugin does not require Ionicons to be installed. Text uses **Inter**, which is available in Figma by default. The TTF in `../05_Assets/Fonts` is included for reference only.

## Notes

- The plugin is a design importer, not a prototype builder. It does not add clickable interactions.
- Frames are created with `figma.createNodeFromSvg`, so they are editable in Figma.
- If you run the plugin more than once, it creates additional pages rather than deleting existing work.
