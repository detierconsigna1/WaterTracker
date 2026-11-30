# WaterTrack · Figma design generator

> **Legacy pipeline.** This folder and its preview in `docs/figma-preview/` are the earlier
> Pulse-based design system. The current, canonical design deliverable for the shipping app —
> including the Water Bills & Payments screens, the upgraded Home dashboard and the
> Home / My Bills / Report / Alerts / Profile tab bar — is [`Figma Design/`](../Figma%20Design/README.md)
> with its generator in `Figma Design/tools/`. Regenerate that package with
> `node "Figma Design/tools/generate.mjs"`. Keep this folder only if you still need the older
> editable-plugin format.

This folder contains a **Figma Desktop plugin** that generates the complete WaterTrack design directly inside Figma.

It creates:

- **41 editable frames** for the public/auth flow, resident app, BHW field app, admin console and shared system screens.
- **5 pages**: Cover, Foundations, Components, All screens and Screen index.
- **One organized All screens board** with all 41 frames grouped by role (Public & Auth, Resident, BHW, Admin, Shared) on a single page.
- **Local paint styles and text styles** for the WaterTrack palette and type scale.
- **Native Figma components** for buttons, badges, chips, inputs, cards, nav items, stat cards and toggles.
- **Editable text and vector icons** in every screen. The plugin imports the shapes and recreates the screen copy as native Figma text layers, so labels, headings and body copy can be edited directly.

The screen content is generated from the same data used by the browser preview in `docs/figma-preview/`.

---

## 1. Run the plugin in Figma Desktop

1. Open **Figma Desktop**.
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select:

   ```text
   D:\TRICODYN\figma-plugin\manifest.json
   ```

4. Run it from **Plugins → Development → WaterTrack Design Generator**.
5. Wait for the notification: `WaterTrack design generated: 41 editable frames · 5 pages · all screens on one organized board.`

The plugin creates pages prefixed with `WT · `. If you run it again, it removes and regenerates those pages. When it finishes, it opens **`WT · 03 All screens`** so the whole organized board is visible immediately.

> Figma plugins can only run inside Figma. There is no supported way to generate a `.fig` file from a terminal, so the plugin is the native Figma deliverable.

---

## 2. Browse the design without Figma

Open:

```text
D:\TRICODYN\docs\figma-preview\index.html
```

This is a dependency-free, high-fidelity preview of all 41 frames. It includes:

- Mobile frames at `390 × 844`
- Desktop frames at `1440 × 900`, scaled to fit
- Role sections and a sticky section navigation
- Print-to-PDF support for design reviews

The same folder contains one SVG per screen:

```text
docs/figma-preview/frames/*.svg
```

You can drag any SVG into Figma as a fallback if you do not want to run the plugin. The plugin is still recommended because it creates native frames, components and styles.

---

## 3. Rebuild the plugin and preview

After editing anything in `figma-plugin/src/`, run:

```powershell
node figma-plugin/build.mjs
```

This does three things:

1. Bundles the plugin source into `figma-plugin/code.js`.
2. Regenerates `docs/figma-preview/index.html`.
3. Exports all 41 SVG frames to `docs/figma-preview/frames/`.

The build also reports any mobile or desktop screen whose content is taller than the visible frame area.

---

## 4. File structure

```text
figma-plugin/
  manifest.json          Figma plugin manifest
  code.js                Generated plugin bundle (do not edit by hand)
  build.mjs              Build + preview generator
  src/
    core.js              Colors, icons, SVG primitives
    blocks.js            Cards, buttons, forms, charts, maps, tables
    shells.js            Mobile, auth and desktop shells
    screens-public.js    5 public/auth screens
    screens-resident-a.js  Home → source detail
    screens-resident-b.js  Stations → profile
    screens-bhw.js       7 BHW field screens
    screens-admin.js     11 admin desktop screens
    screens-shared.js    2 shared system screens
    render.js            Preview HTML renderer
    main.js              Figma plugin entry point
```

---

## 5. Design notes

- **Board:** all 41 screens live on one `WT · 03 All screens` page inside an `All screens · organized board` frame, with one collapsible `Section · …` frame per role.
- **Fonts:** Inter is used first, with Roboto as a fallback. Both are standard Figma fonts.
- **Text:** screen copy is recreated as native text layers; shapes and icons are vectors. Figma's line-height metrics can differ slightly from SVG, so a text layer may need a 1–2 px nudge after import.
- **Palette:** water `#0288D1`, safe `#2E7D32`, caution `#B26A00`, danger `#C62828`, ink `#0F1F2E`, surface `#F5F8FB`.
- **Tap targets:** mobile controls are designed for at least 44 × 44 px.
- **Status:** every status badge includes a text label, not colour alone.
- **Privacy:** health screens use anonymised purok totals; no resident names are shown in health records.
- **Offline:** the sync screen and SMS fallback are part of the resident and BHW flows.
- **Languages:** copy is kept short enough for English, Filipino and Bisaya. The language switcher is visible on the welcome and profile screens.

---

## 6. Troubleshooting

### Figma says the manifest is invalid

Make sure you selected `figma-plugin/manifest.json`, not `code.js`. The manifest points to `code.js` in the same folder.

### The plugin runs but some text uses a fallback font

Install **Inter** or **Roboto** in Figma, or run the plugin again after opening a file that already uses Inter. Figma substitutes missing fonts.

### The plugin finishes but the pages are empty

Open the **Assets** panel and check the page list at the top-left. The generated pages start with `WT · `. If the file already had pages, the plugin adds the new pages after them.

### I want to start over

Run the plugin again. It removes pages whose names start with `WT · ` and regenerates them. Other pages are left untouched.
