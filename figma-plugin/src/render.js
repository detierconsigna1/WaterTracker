/* ==========================================================================
   WaterTrack Figma design generator · rendering + preview
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;

  WT.meta = {
    name: 'WaterTrack · Barangay San Isidro',
    version: '1.0.0',
    device: { mobile: '390 × 844', desktop: '1440 × 900' },
    palette: {
      water: '#0288D1',
      waterDark: '#01579B',
      ink: '#0F1F2E',
      bg: '#F5F8FB',
      safe: '#2E7D32',
      caution: '#B26A00',
      danger: '#C62828',
    },
  };

  WT.renderScreen = (screen) => screen.render();

  WT.renderPreviewHtml = () => {
    const groups = [
      ['public', 'Public & authentication', 'Onboarding, sign-in, OTP and account approval.'],
      ['resident', 'Resident app', 'Daily water pulse, reports, sources, stations, sanitation and health.'],
      ['bhw', 'BHW / Inspector field app', 'Tasks, QR scanning, source tests, inspections and surveys.'],
      ['shared', 'Shared system screens', 'Offline queue and the admin notification center.'],
      ['admin', 'Barangay Admin console', 'Desktop command center, analytics, registries and settings.'],
    ];
    let nav = '';
    let sections = '';
    groups.forEach(([role, title, description]) => {
      const screens = WT.screens.filter((screen) => screen.role === role);
      if (!screens.length) return;
      nav += `<a href="#${role}">${title} <span>${screens.length}</span></a>`;
      sections += `<section id="${role}" class="section">
        <header class="section-head">
          <div>
            <p class="eyebrow">${role.toUpperCase()}</p>
            <h2>${title}</h2>
            <p>${description}</p>
          </div>
          <span class="count">${screens.length} frames</span>
        </header>
        <div class="grid">`;
      screens.forEach((screen) => {
        sections += `<article class="frame ${screen.device}">
          <div class="frame-head">
            <div><strong>${screen.title}</strong><code>${screen.id}</code></div>
            <span class="device">${WT.meta.device[screen.device]}</span>
          </div>
          <div class="canvas ${screen.device}">${screen.render()}</div>
        </article>`;
      });
      sections += `</div></section>`;
    });
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>WaterTrack · High-fidelity Figma design preview</title>
<style>
  :root {
    --water:#0288D1; --water-dark:#01579B; --ink:#0F1F2E; --muted:#627D98;
    --bg:#F5F8FB; --line:#D9E2EC; --paper:#FFFFFF; --safe:#2E7D32;
    --caution:#B26A00; --danger:#C62828; --night:#081826;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0; background: var(--night); color: #EAF3FA;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  }
  a { color: inherit; text-decoration: none; }
  .top {
    padding: 48px 48px 28px; background:
      radial-gradient(900px 300px at 10% 0%, rgba(2,136,209,.35), transparent 65%),
      radial-gradient(700px 260px at 90% 0%, rgba(0,137,123,.18), transparent 65%);
    border-bottom: 1px solid rgba(255,255,255,.08);
  }
  .top-inner { max-width: 1500px; margin: 0 auto; }
  .brand { display:flex; align-items:center; gap:14px; margin-bottom: 28px; }
  .brand-mark {
    width: 42px; height: 42px; border-radius: 13px; background: var(--water);
    display:grid; place-items:center; font-weight: 900; font-size: 20px; color: #fff;
    box-shadow: 0 10px 30px rgba(2,136,209,.35);
  }
  .brand strong { display:block; font-size: 15px; letter-spacing: .01em; }
  .brand span { display:block; color: #9FB6C9; font-size: 11px; margin-top: 3px; }
  h1 { font-size: clamp(30px, 4vw, 52px); line-height: 1.04; margin: 0 0 12px; letter-spacing: -.03em; }
  h1 em { color: #6FD0FF; font-style: normal; }
  .lede { max-width: 780px; color: #B7CAD9; font-size: 15px; line-height: 1.7; margin: 0 0 26px; }
  .meta-row { display:flex; flex-wrap:wrap; gap: 10px; }
  .pill {
    border: 1px solid rgba(255,255,255,.13); background: rgba(255,255,255,.055);
    padding: 8px 12px; border-radius: 999px; font-size: 11px; color: #CFE0EC;
  }
  .pill b { color: #fff; }
  .nav {
    position: sticky; top: 0; z-index: 20; padding: 14px 48px;
    background: rgba(8,24,38,.9); backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(255,255,255,.08);
    display:flex; gap: 8px; overflow-x:auto;
  }
  .nav a {
    white-space: nowrap; font-size: 11px; color: #B7CAD9; padding: 8px 12px;
    border: 1px solid rgba(255,255,255,.1); border-radius: 8px;
  }
  .nav a:hover { color: #fff; border-color: rgba(111,208,255,.45); background: rgba(2,136,209,.15); }
  .nav span { color: #6FD0FF; margin-left: 6px; font-weight: 800; }
  main { max-width: 1500px; margin: 0 auto; padding: 36px 48px 80px; }
  .section { margin: 0 0 64px; scroll-margin-top: 84px; }
  .section-head { display:flex; justify-content:space-between; gap:24px; align-items:flex-end; margin-bottom: 22px; }
  .section-head h2 { margin: 4px 0 6px; font-size: 24px; letter-spacing: -.02em; }
  .section-head p { margin: 0; color: #9FB6C9; font-size: 12px; line-height: 1.6; }
  .eyebrow { margin: 0; color: #6FD0FF; font-size: 9px; font-weight: 800; letter-spacing: .16em; }
  .count { color: #9FB6C9; font-size: 10px; border: 1px solid rgba(255,255,255,.12); padding: 7px 10px; border-radius: 999px; white-space: nowrap; }
  .grid { display:flex; flex-wrap:wrap; gap: 30px; align-items:flex-start; }
  .frame {
    background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.1);
    border-radius: 18px; padding: 12px; box-shadow: 0 24px 60px rgba(0,0,0,.25);
  }
  .frame.mobile { width: 414px; }
  .frame.desktop { width: 744px; }
  .frame-head {
    display:flex; justify-content:space-between; gap:12px; align-items:flex-start;
    padding: 2px 2px 12px;
  }
  .frame-head strong { display:block; font-size: 11px; color: #fff; }
  .frame-head code { display:block; color: #7E99AD; font-size: 9px; margin-top: 4px; }
  .device { color: #7E99AD; font-size: 8px; white-space: nowrap; border: 1px solid rgba(255,255,255,.1); padding: 4px 7px; border-radius: 6px; }
  .canvas { background: #fff; border-radius: 12px; overflow: hidden; }
  .canvas.mobile { width: 390px; height: 844px; }
  .canvas.desktop { width: 720px; height: 450px; }
  .canvas svg { display:block; width: 100%; height: 100%; }
  .footer { max-width: 1500px; margin: 0 auto; padding: 0 48px 56px; color: #7E99AD; font-size: 11px; line-height: 1.7; }
  @media (max-width: 900px) {
    .top, .nav, main, .footer { padding-left: 20px; padding-right: 20px; }
    .frame.mobile { width: 100%; max-width: 414px; }
    .canvas.mobile { width: 100%; height: auto; aspect-ratio: 390 / 844; }
    .frame.desktop { width: 100%; max-width: 744px; }
    .canvas.desktop { width: 100%; height: auto; aspect-ratio: 1440 / 900; }
    .section-head { flex-direction: column; align-items: flex-start; }
  }
  @media print {
    body { background: #fff; color: #111; }
    .top { background: #fff; border: 0; padding: 20px 0; }
    .nav { display: none; }
    main { padding: 0; max-width: none; }
    .frame { break-inside: avoid; box-shadow: none; border-color: #ddd; background: #fff; }
    .frame-head strong { color: #111; }
    .frame-head code, .device { color: #666; }
    .section { break-before: page; }
    .section:first-of-type { break-before: auto; }
  }
</style>
</head>
<body>
  <header class="top">
    <div class="top-inner">
      <div class="brand">
        <div class="brand-mark">W</div>
        <div><strong>WaterTrack</strong><span>Barangay San Isidro · Los Baños, Laguna</span></div>
      </div>
      <h1>High-fidelity design.<br/><em>Ready for Figma.</em></h1>
      <p class="lede">A complete visual system for the WaterTrack mobile PWA and barangay admin console. The same screen data powers the Figma generator plugin in <code>figma-plugin/</code>. Frames are shown at 390 × 844 (mobile) and 1440 × 900 (desktop) and scaled to fit this preview.</p>
      <div class="meta-row">
        <span class="pill"><b>41</b> frames</span>
        <span class="pill"><b>3</b> roles + shared</span>
        <span class="pill"><b>EN / FIL / CEB</b> ready</span>
        <span class="pill"><b>WCAG</b> tap targets</span>
        <span class="pill"><b>RA 10173</b> privacy-safe</span>
      </div>
    </div>
  </header>
  <nav class="nav">${nav}</nav>
  <main>${sections}</main>
  <footer class="footer">
    <strong>How to use this preview:</strong> open <code>docs/figma-preview/index.html</code> in a browser, or print to PDF for a design review. To generate the native Figma file, import <code>figma-plugin/manifest.json</code> in Figma Desktop and run <strong>WaterTrack Design Generator</strong>. Each screen becomes an editable frame with editable text and vector icons.
  </footer>
</body>
</html>`;
  };
})();
