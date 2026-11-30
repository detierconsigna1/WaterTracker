# Component specs

These are the shared primitives used across the WaterTrack mobile screens.

## Screen

- Horizontal padding: 16 px
- Top padding: 16 px
- Content gap: 16 px
- Bottom safe area: 28 px
- Scrollable content; no horizontal scroll

## AppHeader

- Paper background, 1 px bottom border
- Safe-area top + 6 px
- 38 × 38 icon buttons, 12 px radius
- Brand mark 36 × 36, 10.8 px radius
- Title: h3 / 17 px / 700 / -0.2 tracking
- Subtitle: small / 13 px / 400
- Unread badge: 17 px high, danger red, 2 px white border

## Tab bar

- 83 px tall
- Role-aware item count: 5 (Resident), 5 (BHW), 6 (Admin)
- Equal-width columns, 22 px icon
- 10 px / 600 label (9 px for the 6-tab Admin bar)
- Active: water blue; inactive: muted
- Resident and BHW alerts are stack screens, not tabs; the header bell remains

## Card

- 16 px radius
- 1 px border
- 16 px padding
- 0 4 px 12 px rgba(15,31,46,0.10) shadow

## Button

- 12 px radius
- Height: 38 / 46 / 54 px
- Font: 13 / 14 / 16 px, 700
- Icon: 15 / 18 px
- Variants: primary, secondary, outline, ghost, danger, success

## Input

- 12 px radius
- 46 px minimum height
- 104 px multiline minimum height
- 12 px horizontal padding
- 18 px icon, 8 px gap
- Label: 12 px / 700
- Hint/error: 13 px

## Badge

- 22 px tall
- 999 px radius
- 10 px uppercase label
- Tones: safe, caution, danger, water, neutral

## Chip

- 34 px tall
- 999 px radius
- 12 px label
- Active: water background + white text

## StatTile

- 2-column grid, 9 px gap
- 112 px tall
- 27 px value / 800
- 11 px uppercase label / 700
- 11 px note / 400

## Toast / modal / empty state

The app uses the same card and button primitives. Toast is a floating dark pill with an icon; modals are bottom-sheet cards with a title, subtitle, and submit button; empty states use a 60 px icon tile, 17 px title, and 13 px body.
