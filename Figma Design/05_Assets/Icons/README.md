# Icons & images

## Ionicons

The Expo app uses `@expo/vector-icons/Ionicons`. The design screens use the exact icon shapes converted to vector paths, so they do not depend on a font at render time. The original font and source data are included for reference:

- `Fonts/Ionicons.ttf`
- `Fonts/Ionicons.glyphmap.json`
- `Fonts/Ionicons.paths.json` (generated vector path data for every Ionicon)

The icon names and glyph codes match the app. Install the TTF only if you want to edit or add icon glyphs later.

## Icon inventory

Open `Ionicons_Icon_Sheet.svg` for a visual inventory of the icons used across the design. The sheet is generated from the same glyph map as the app.

## App images

The original Expo app assets are copied into `../App Assets`:

- `icon.png`
- `splash-icon.png`
- `favicon.png`
- `android-icon-background.png`
- `android-icon-foreground.png`
- `android-icon-monochrome.png`

These files are copied, not modified. The source remains `D:/TRICODYN/mobile/assets`.
