# Fidelity notes

## Source of truth

The Expo Go app in `D:/TRICODYN/mobile` is the source of truth. The design package was generated from the actual screen code, theme tokens, seed data, labels, and navigation structure.

## Colors

Light and dark palettes are copied 1:1 from `src/theme/colors.ts`. The wireframe palette is a grayscale derivative for structural review only.

## Typography

The app uses the system font through React Native. The design package uses **Inter** in the Figma files so the text renders consistently on Windows and macOS. Switch to **SF Pro Text** (iOS) or **Roboto** (Android) if you need platform-exact metrics.

## Layout

- Content padding: 16 px horizontal, 16 px top, 16 px gap.
- Header: 64 px content row below the 47 px status bar; 1 px bottom border.
- Tab bar: 83 px tall with 5 equal columns for Resident/BHW and 6 equal columns for Admin.
- Stat strip: 64 px tall, 8 px gap, 14 px radius, 23 px value, 9 px uppercase label.
- Card: 16 px radius, 1 px border, 16 px padding, soft shadow.
- Button: 12 px radius; 38 / 46 / 54 px heights.
- Input: 12 px radius; 46 px minimum height; 104 px multiline height.

## Icons

The design uses the same Ionicons names as the app. Every icon is embedded as a vector path generated from the real Ionicons glyph, so no font installation is required to view or import the screens. The full TTF, glyph map, and generated path data are included in `05_Assets/Fonts` for reference and future edits. The icon inventory sheet is in `05_Assets/Icons/Ionicons_Icon_Sheet.svg`.

## What is intentionally not included

- No native `.fig` binary is generated outside Figma. Figma does not expose a public offline `.fig` writer. Import the SVGs or run the included Figma plugin instead.
- No interactive prototype links are embedded in the SVGs. Use Figma prototyping after import if you need clickable review.
- No new features, screens, colors, or components were introduced.
