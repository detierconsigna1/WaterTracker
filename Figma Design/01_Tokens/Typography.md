# Typography

WaterTrack uses the platform system font through React Native's `Platform.select`:

- iOS: `System` (SF Pro)
- Android: `sans-serif` (Roboto)
- Web/default: `System`

For the Figma design files, **Inter** is used as a cross-platform stand-in because it is available in Figma and closely matches the metrics of SF Pro / Roboto. If you need platform-exact typography, switch the text styles to **SF Pro Text** on macOS or **Roboto** on Windows/Android.

| Token | Size | Line height | Weight | Letter spacing | Usage |
| --- | ---: | ---: | ---: | ---: | --- |
| `h1` | 28 | 34 | 800 | -0.4 | Auth hero, large headings |
| `h2` | 22 | 28 | 800 | -0.2 | Card heroes, section heroes |
| `h3` | 17 | 23 | 700 | 0 | Card titles, header title |
| `body` | 15 | 22 | 400 | 0 | Body copy |
| `small` | 13 | 19 | 400 | 0 | Supporting copy |
| `caption` | 11 | 16 | 700 | 0.5 | Uppercase metadata |
| `label` | 12 | 17 | 700 | 0 | Buttons, labels, chips |
| `mono` | 13 | 19 | 600 | 0 | Codes, numeric values |

## Type rules

- Headings use **800** weight and negative tracking for a compact, civic-tech feel.
- Captions are **11 px / 700 / 0.5 tracking / uppercase**.
- Labels are **12 px / 700** and are used for buttons, badges, and field labels.
- Numeric values use the same system stack; monospace is reserved for QR tokens and technical codes.
- Do not introduce new font families. The mobile app intentionally uses system fonts.
