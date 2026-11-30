import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  W,
  H,
  PAD,
  light,
  dark,
  wire,
  TYPOGRAPHY,
  SPACING,
  RADII,
  FONT_STACK,
  FONT_MONO,
  loadGlyphs,
  setIconPaths,
  iconSvg,
  brandMark,
  avatarSvg,
  statusBarSvg,
  headerSvg,
  tabBarSvg,
  escapeXml,
  Renderer,
  renderScreen,
  renderAuth,
  renderCover,
} from './design-core.mjs';
import { SCREENS } from './screens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIGMA = path.resolve(__dirname, '..');
const ROOT = path.resolve(FIGMA, '..');
const MOBILE = path.join(ROOT, 'mobile');
const WIRE = path.join(ROOT, 'Wireframe V2');

const GLYPH_PATH = path.join(
  MOBILE,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'glyphmaps',
  'Ionicons.json',
);
const FONT_PATH = path.join(
  MOBILE,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'Fonts',
  'Ionicons.ttf',
);

const glyphs = loadGlyphs(GLYPH_PATH);
const iconPathsPath = path.join(FIGMA, '05_Assets', 'Fonts', 'Ionicons.paths.json');
if (fs.existsSync(iconPathsPath)) {
  setIconPaths(JSON.parse(fs.readFileSync(iconPathsPath, 'utf8')));
}

function ensure(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function write(file, content) {
  ensure(path.dirname(file));
  fs.writeFileSync(file, content, 'utf8');
}

function copy(source, destination) {
  ensure(path.dirname(destination));
  fs.copyFileSync(source, destination);
}

function copyDirectory(source, destination) {
  ensure(destination);
  fs.cpSync(source, destination, { recursive: true });
}

const ROLE_LABEL = {
  auth: 'Auth',
  resident: 'Resident',
  bhw: 'BHW',
  admin: 'Admin',
  shared: 'Shared',
};

const ROLE_COLOR = {
  auth: light.water,
  resident: light.safe,
  bhw: light.waterDark,
  admin: light.ink,
  shared: light.caution,
};

const USED_ICONS = [
  ['water', 'water'],
  ['water-outline', 'water-outline'],
  ['home', 'home'],
  ['home-outline', 'home-outline'],
  ['search', 'search'],
  ['search-outline', 'search-outline'],
  ['map-outline', 'map-outline'],
  ['add-circle', 'add-circle'],
  ['add-circle-outline', 'add-circle-outline'],
  ['notifications-outline', 'notifications-outline'],
  ['person', 'person'],
  ['person-outline', 'person-outline'],
  ['grid', 'grid'],
  ['grid-outline', 'grid-outline'],
  ['menu', 'menu'],
  ['menu-outline', 'menu-outline'],
  ['apps-outline', 'apps-outline'],
  ['clipboard-outline', 'clipboard-outline'],
  ['qr-code-outline', 'qr-code-outline'],
  ['alert-circle', 'alert-circle'],
  ['alert-circle-outline', 'alert-circle-outline'],
  ['bar-chart', 'bar-chart'],
  ['bar-chart-outline', 'bar-chart-outline'],
  ['people', 'people'],
  ['people-outline', 'people-outline'],
  ['ellipsis-horizontal', 'ellipsis-horizontal'],
  ['chevron-back', 'chevron-back'],
  ['chevron-forward', 'chevron-forward'],
  ['arrow-forward', 'arrow-forward'],
  ['arrow-forward-outline', 'arrow-forward-outline'],
  ['open-outline', 'open-outline'],
  ['flask-outline', 'flask-outline'],
  ['medkit-outline', 'medkit-outline'],
  ['shield-checkmark-outline', 'shield-checkmark-outline'],
  ['shield-outline', 'shield-outline'],
  ['megaphone-outline', 'megaphone-outline'],
  ['time-outline', 'time-outline'],
  ['calendar-outline', 'calendar-outline'],
  ['pricetag-outline', 'pricetag-outline'],
  ['storefront-outline', 'storefront-outline'],
  ['business-outline', 'business-outline'],
  ['call-outline', 'call-outline'],
  ['mail-outline', 'mail-outline'],
  ['lock-closed-outline', 'lock-closed-outline'],
  ['eye-outline', 'eye-outline'],
  ['log-in-outline', 'log-in-outline'],
  ['log-out-outline', 'log-out-outline'],
  ['checkmark', 'checkmark'],
  ['checkmark-circle-outline', 'checkmark-circle-outline'],
  ['checkmark-done-outline', 'checkmark-done-outline'],
  ['close', 'close'],
  ['close-circle', 'close-circle'],
  ['close-circle-outline', 'close-circle-outline'],
  ['warning', 'warning'],
  ['warning-outline', 'warning-outline'],
  ['information-circle-outline', 'information-circle-outline'],
  ['help-circle-outline', 'help-circle-outline'],
  ['cloud-offline-outline', 'cloud-offline-outline'],
  ['cloud-done-outline', 'cloud-done-outline'],
  ['cloud-upload-outline', 'cloud-upload-outline'],
  ['location-outline', 'location-outline'],
  ['locate-outline', 'locate-outline'],
  ['navigate-outline', 'navigate-outline'],
  ['camera-outline', 'camera-outline'],
  ['image-outline', 'image-outline'],
  ['create-outline', 'create-outline'],
  ['settings-outline', 'settings-outline'],
  ['person-add-outline', 'person-add-outline'],
  ['refresh-outline', 'refresh-outline'],
  ['sync-outline', 'sync-outline'],
  ['send-outline', 'send-outline'],
  ['save-outline', 'save-outline'],
  ['share-outline', 'share-outline'],
  ['document-text-outline', 'document-text-outline'],
  ['document-outline', 'document-outline'],
  ['card-outline', 'card-outline'],
  ['receipt-outline', 'receipt-outline'],
  ['wallet-outline', 'wallet-outline'],
  ['file-tray-outline', 'file-tray-outline'],
  ['pulse-outline', 'pulse-outline'],
  ['speedometer-outline', 'speedometer-outline'],
  ['contrast-outline', 'contrast-outline'],
  ['language-outline', 'language-outline'],
  ['keypad-outline', 'keypad-outline'],
  ['construct-outline', 'construct-outline'],
  ['thermometer-outline', 'thermometer-outline'],
  ['analytics-outline', 'analytics-outline'],
  ['chatbubble-ellipses-outline', 'chatbubble-ellipses-outline'],
  ['battery-full', 'battery-full'],
  ['cellular', 'cellular'],
  ['wifi', 'wifi'],
];

function screenSvg(spec, mode) {
  return spec.auth ? renderAuth(spec, mode, glyphs) : renderScreen(spec, mode, glyphs);
}

function swatchSection(r, colors, names) {
  const startY = r.y;
  names.forEach((name, index) => {
    const col = index % 6;
    const row = Math.floor(index / 6);
    const x = r.x + col * 176;
    const y = startY + row * 76;
    const value = name === 'transparent' ? 'transparent' : colors[name];
    r.add(r.rect(x, y, 158, 48, 10, value, colors.line));
    r.add(r.text(name, x, y + 64, { size: 11, weight: 700, fill: colors.ink }));
    r.add(r.text(name === 'transparent' ? '—' : colors[name], x + 158, y + 64, { size: 10, weight: 600, fill: colors.muted, anchor: 'end', mono: true }));
  });
  r.y += Math.ceil(names.length / 6) * 76 + 18;
}

function sectionLabel(r, label, note = null) {
  r.add(r.text(label, r.x, r.y, { size: 18, weight: 800, fill: r.c.ink }));
  if (note) r.add(r.text(note, r.x, r.y + 18, { size: 12, fill: r.c.muted }));
  r.y += note ? 42 : 32;
}

function renderComponentSheet(mode) {
  const isWire = mode === 'wire';
  const c = isWire ? wire : mode === 'dark' ? dark : light;
  const r = new Renderer(c, glyphs, { wire: isWire, y: 178, maxY: 2700 });
  r.x = 60;
  r.w = 1080;
  r.add(`<rect width="1200" height="2700" fill="${c.bg}"/>`);
  r.add(`<rect width="1200" height="140" fill="${c.paper}"/>`);
  r.add(`<line x1="0" y1="140" x2="1200" y2="140" stroke="${c.line}"/>`);
  r.add(brandMark(glyphs, c, 60, 46, 46, false));
  r.add(r.text('WaterTrack · Component Library', 124, 72, { size: 28, weight: 800, fill: c.ink, letterSpacing: -0.5 }));
  r.add(r.text(isWire ? 'Wireframe V2 · grayscale component reference' : `${mode === 'dark' ? 'Dark theme' : 'Light theme'} · 390 × 844 reference`, 124, 96, { size: 13, fill: c.muted }));
  r.add(r.text('COMPONENTS · ICONS · TYPOGRAPHY', 1140, 70, { size: 11, weight: 700, fill: c.muted, anchor: 'end', letterSpacing: 1 }));
  r.add(r.text('v1.0 · WaterTrack mobile', 1140, 90, { size: 11, fill: c.muted, anchor: 'end' }));

  sectionLabel(r, 'Color tokens', 'Theme palette copied from the Expo app.');
  swatchSection(r, c, ['bg', 'paper', 'card', 'ink', 'text', 'muted', 'faint', 'line', 'lineSoft', 'water', 'waterDark', 'waterSoft']);
  swatchSection(r, c, ['waterTint', 'safe', 'safeSoft', 'caution', 'cautionSoft', 'danger', 'dangerSoft', 'white', 'black', 'overlay', 'shadow', 'transparent']);

  sectionLabel(r, 'Typography', 'System font stack; Inter is used for cross-platform Figma rendering.');
  const typeY = r.y;
  TYPOGRAPHY.forEach((token, index) => {
    const y = typeY + index * 43;
    r.add(r.rect(60, y - 20, 1080, 41, 8, index % 2 === 0 ? c.card : 'transparent', index % 2 === 0 ? c.lineSoft : 'transparent'));
    r.add(r.text(`${token.name} · ${token.size}/${token.line} · ${token.weight}`, 76, y + 7, { size: 11, weight: 700, fill: c.muted, mono: true }));
    r.add(r.text(token.uppercase ? 'BARANGAY WATER UPDATE' : 'Barangay water update', 360, y + 7, { size: token.size, weight: token.weight, fill: c.ink, mono: token.mono, letterSpacing: token.letterSpacing, maxChars: 46 }));
  });
  r.y += TYPOGRAPHY.length * 43 + 18;

  sectionLabel(r, 'Buttons', 'Primary, secondary, outline, ghost, danger, and success.');
  const buttonVariants = ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'];
  buttonVariants.forEach((variant, index) => {
    r.add(r.button(60 + index * 178, r.y, 166, variant[0].toUpperCase() + variant.slice(1), { variant, h: 46, size: 13, icon: index === 0 ? 'arrow-forward' : null }));
  });
  r.y += 60;
  [['sm', 38, 13], ['md', 46, 14], ['lg', 54, 16]].forEach(([label, height, size], index) => {
    r.add(r.button(60 + index * 178, r.y, 166, `Button ${label}`, { h: height, size, icon: 'checkmark' }));
  });
  r.y += 74;

  sectionLabel(r, 'Badges & chips', 'Status badges and filter chips.');
  [['safe', 'Safe'], ['caution', 'Caution'], ['danger', 'Unsafe'], ['water', 'Water'], ['neutral', 'Neutral']].forEach(([tone, label], index) => {
    r.add(r.badge(label, 60 + index * 100, r.y, tone));
  });
  r.y += 36;
  r.chips(['All', 'Pending', 'Assigned', 'In progress', 'Resolved'], 'All', 60, r.y);
  r.y += 8;

  sectionLabel(r, 'Inputs', 'Rounded 12 px fields with icon and required states.');
  r.add(r.input('Email or mobile', 'resident1@watertrack.ph', 60, r.y, 500, { icon: 'mail-outline', required: true }));
  r.add(r.input('Search', '', 60 + 524, r.y, 500, { icon: 'search', placeholder: true, hint: 'Placeholder text uses the faint token.' }));
  r.y += 78;
  r.add(r.input('Notes', 'Water is slightly cloudy after the rain.', 60, r.y, 1080, { multiline: true, icon: 'create-outline', hint: 'Multiline fields use a 104 px minimum height.' }));
  r.y += 140;

  sectionLabel(r, 'Cards, stats & list rows', `The same primitives used across all ${SCREENS.length} screens.`);
  r.w = 520;
  r.statTiles([
    { label: 'Open incidents', value: 5, note: 'Submitted, assigned, or in progress', icon: 'alert-circle-outline', tone: 'caution' },
    { label: 'Unsafe sources', value: 1, note: 'Needs immediate follow-up', icon: 'water-outline', tone: 'danger' },
  ]);
  r.w = 1080;
  r.list([
    {
      title: 'Cloudy water from the communal faucet',
      subtitle: 'WT-2026-001001 · PUROK 1 — MABINI',
      badge: 'Assigned',
      badgeTone: 'caution',
      body: 'The water near Mabini Street is cloudy and has a slight smell.',
      meta: 'Ana Reyes · 3h ago',
      icon: 'alert-circle-outline',
    },
  ], { h: 90 });
  r.y = 1840;
  r.w = 520;
  r.pulseCard({ score: 78, total: 41, noSupply: 2, selected: 'Clear', compact: true });
  r.x = 640;
  r.w = 500;
  r.y = 1840;
  r.qrCard({ title: 'Source QR', code: 'WT1:WS-P1-01-1000', name: 'Mabini Deep Well' });
  r.x = 60;
  r.w = 1080;

  r.y = 2150;
  sectionLabel(r, 'Headers & tab bars', 'Role-aware navigation and shared stack headers.');
  const heads = [
    { x: 60, y: 2210, label: 'Resident tab', role: 'resident', active: 'home', title: 'Good morning, Juan', subtitle: 'Purok 1 — Mabini · Saturday, Oct 31' },
    { x: 480, y: 2210, label: 'BHW tab', role: 'bhw', active: 'dashboard', title: 'Good morning, Ana', subtitle: 'Purok 1 — Mabini · BHW field desk' },
    { x: 900, y: 2210, label: 'Admin tab', role: 'admin', active: 'dashboard', title: 'Barangay overview', subtitle: 'Barangay San Isidro · San Isidro' },
  ];
  heads.forEach((head) => {
    r.add(r.text(head.label, head.x, head.y - 10, { size: 11, weight: 700, fill: c.muted, letterSpacing: 0.5 }));
    r.add(`<g transform="translate(${head.x} ${head.y})">`);
    r.add(headerSvg(c, glyphs, { title: head.title, subtitle: head.subtitle, showBrand: true }));
    r.add(`</g>`);
    r.add(`<g transform="translate(${head.x} ${head.y + 300 - 761})">`);
    r.add(tabBarSvg(c, glyphs, head.role, head.active));
    r.add(`</g>`);
  });
  r.add(r.text('Every screen is 390 × 844. Tab bars are 83 px tall; shared stack screens use a back header and no tab bar.', 60, 2650, { size: 11, fill: c.muted }));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="2700" viewBox="0 0 1200 2700" role="img" aria-label="WaterTrack component library">
  <defs>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${c.shadow}" flood-opacity="0.14"/>
    </filter>
  </defs>
  ${r.parts.join('')}
</svg>`;
}

function renderIconSheet() {
  const c = light;
  const columns = 8;
  const cellW = 132;
  const cellH = 104;
  const rows = Math.ceil(USED_ICONS.length / columns);
  const height = 190 + rows * cellH + 40;
  const parts = [];
  parts.push(`<rect width="1200" height="${height}" fill="${c.bg}"/>`);
  parts.push(`<rect width="1200" height="140" fill="${c.paper}"/>`);
  parts.push(`<line x1="0" y1="140" x2="1200" y2="140" stroke="${c.line}"/>`);
  parts.push(brandMark(glyphs, c, 60, 46, 46, false));
  parts.push(`<text x="124" y="72" font-family="${FONT_STACK}" font-size="28" font-weight="800" fill="${c.ink}">Ionicons · icon inventory</text>`);
  parts.push(`<text x="124" y="96" font-family="${FONT_STACK}" font-size="13" fill="${c.muted}">Icons used by the WaterTrack Expo app · embedded as vector paths for Figma import.</text>`);
  parts.push(`<text x="1140" y="78" font-family="${FONT_STACK}" font-size="11" font-weight="700" fill="${c.muted}" text-anchor="end" letter-spacing="1">${USED_ICONS.length} ICONS</text>`);
  USED_ICONS.forEach(([name], index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = 60 + col * cellW;
    const y = 180 + row * cellH;
    parts.push(`<rect x="${x}" y="${y}" width="${cellW - 14}" height="${cellH - 14}" rx="14" fill="${c.card}" stroke="${c.line}"/>`);
    parts.push(iconSvg(glyphs, name, x + (cellW - 14) / 2, y + 35, 30, c.water));
    parts.push(`<text x="${x + (cellW - 14) / 2}" y="${y + 72}" font-family="${FONT_STACK}" font-size="9" font-weight="600" fill="${c.ink}" text-anchor="middle">${name}</text>`);
  });
  parts.push(`<text x="60" y="${height - 20}" font-family="${FONT_STACK}" font-size="11" fill="${c.muted}">Source: @expo/vector-icons Ionicons glyph map · outlines converted to vector paths · TTF and path data included in 05_Assets/Fonts.</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img" aria-label="Ionicons icon inventory">
  ${parts.join('')}
</svg>`;
}

function flowNode(x, y, title, subtitle, tone = 'water', width = 178, height = 66) {
  const palette = {
    water: [light.waterSoft, light.water, light.waterDark],
    safe: [light.safeSoft, light.safe, light.safe],
    caution: [light.cautionSoft, light.caution, light.caution],
    danger: [light.dangerSoft, light.danger, light.danger],
    ink: [light.lineSoft, light.ink, light.ink],
    neutral: [light.lineSoft, light.muted, light.ink],
  }[tone] ?? [light.waterSoft, light.water, light.waterDark];
  return {
    x,
    y,
    w: width,
    h: height,
    title,
    subtitle,
    bg: palette[0],
    border: palette[1],
    fg: palette[2],
  };
}

function renderFlow(title, subtitle, nodes, edges, accent = light.water) {
  const width = 1400;
  const height = 900;
  const map = new Map(nodes.map((node) => [node.id, node]));
  const parts = [];
  parts.push(`<rect width="${width}" height="${height}" fill="${light.bg}"/>`);
  parts.push(`<rect width="${width}" height="132" fill="${light.paper}"/>`);
  parts.push(`<line x1="0" y1="132" x2="${width}" y2="132" stroke="${light.line}"/>`);
  parts.push(brandMark(glyphs, light, 60, 42, 46, false));
  parts.push(`<text x="124" y="68" font-family="${FONT_STACK}" font-size="28" font-weight="800" fill="${light.ink}">${escapeXml(title)}</text>`);
  parts.push(`<text x="124" y="92" font-family="${FONT_STACK}" font-size="13" fill="${light.muted}">${escapeXml(subtitle)}</text>`);
  parts.push(`<text x="1340" y="74" font-family="${FONT_STACK}" font-size="11" font-weight="700" fill="${light.muted}" text-anchor="end" letter-spacing="1">NAVIGATION FLOW</text>`);
  parts.push(`<rect x="60" y="164" width="1280" height="650" rx="24" fill="${light.card}" stroke="${light.line}"/>`);
  const labelRects = [];
  const homeIds = new Set(['home', 'overview', 'reportTab']);
  edges.forEach(([fromId, toId, label]) => {
    const from = map.get(fromId);
    const to = map.get(toId);
    if (!from || !to) return;
    let sx;
    let sy;
    let tx;
    let ty;
    let d;
    if (to.x > from.x + from.w + 20) {
      sx = from.x + from.w;
      sy = from.y + from.h / 2;
      tx = to.x;
      ty = to.y + to.h / 2;
      const mid = (sx + tx) / 2;
      d = `M${sx} ${sy} C${mid} ${sy}, ${mid} ${ty}, ${tx} ${ty}`;
    } else if (to.y > from.y + from.h + 20) {
      sx = from.x + from.w / 2;
      sy = from.y + from.h;
      tx = to.x + to.w / 2;
      ty = to.y;
      const mid = (sy + ty) / 2;
      d = `M${sx} ${sy} C${sx} ${mid}, ${tx} ${mid}, ${tx} ${ty}`;
    } else {
      sx = from.x;
      sy = from.y + from.h / 2;
      tx = to.x + to.w;
      ty = to.y + to.h / 2;
      d = `M${sx} ${sy} C${sx - 38} ${sy}, ${tx + 38} ${ty}, ${tx} ${ty}`;
    }
    parts.push(`<path d="${d}" stroke="${accent}" stroke-width="2" fill="none" opacity="0.55" marker-end="url(#flowArrow)"/>`);
    if (label && !homeIds.has(fromId)) {
      const lx = (sx + tx) / 2;
      const ly = (sy + ty) / 2 - 7;
      const labelWidth = Math.max(42, label.length * 5.6 + 16);
      const rect = { x: lx - labelWidth / 2, y: ly - 10, w: labelWidth, h: 20 };
      const hitsLabel = labelRects.some((other) => (
        rect.x < other.x + other.w && rect.x + rect.w > other.x
        && rect.y < other.y + other.h && rect.y + rect.h > other.y
      ));
      const hitsNode = nodes.some((node) => (
        rect.x < node.x + node.w && rect.x + rect.w > node.x
        && rect.y < node.y + node.h && rect.y + rect.h > node.y
      ));
      const insideChart = rect.x > 70 && rect.x + rect.w < 1330 && rect.y > 170 && rect.y + rect.h < 810;
      if (!hitsLabel && !hitsNode && insideChart) {
        parts.push(`<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" rx="10" fill="${light.paper}" stroke="${light.line}"/>`);
        parts.push(`<text x="${lx}" y="${ly + 4}" font-family="${FONT_STACK}" font-size="9" font-weight="700" fill="${light.muted}" text-anchor="middle">${escapeXml(label)}</text>`);
        labelRects.push(rect);
      }
    }
  });
  nodes.forEach((node) => {
    parts.push(`<rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="16" fill="${node.bg}" stroke="${node.border}" stroke-width="1.2"/>`);
    parts.push(`<text x="${node.x + 16}" y="${node.y + 27}" font-family="${FONT_STACK}" font-size="13" font-weight="700" fill="${node.fg}">${node.title}</text>`);
    if (node.subtitle) parts.push(`<text x="${node.x + 16}" y="${node.y + 46}" font-family="${FONT_STACK}" font-size="10" fill="${light.muted}" letter-spacing="0.2">${node.subtitle}</text>`);
  });
  const legendY = 842;
  ['Role home', 'Shared screen', 'Auth / gate', 'Data action'].forEach((label, index) => {
    const x = 60 + index * 180;
    const colors = [light.water, light.caution, light.safe, light.ink];
    parts.push(`<rect x="${x}" y="${legendY - 10}" width="12" height="12" rx="3" fill="${colors[index]}"/>`);
    parts.push(`<text x="${x + 20}" y="${legendY}" font-family="${FONT_STACK}" font-size="11" fill="${light.muted}">${label}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <marker id="flowArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="${accent}" opacity="0.8"/>
    </marker>
  </defs>
  ${parts.join('')}
</svg>`;
}

function buildFlows() {
  return [
    {
      file: 'Auth_Flow',
      title: 'Auth & onboarding flow',
      subtitle: 'Welcome → sign in or register → OTP → pending approval → role home.',
      nodes: [
        flowNode(80, 250, 'Welcome', 'Public landing', 'safe', 170),
        flowNode(310, 170, 'Login', 'Email / password', 'water', 170),
        flowNode(310, 330, 'Register', 'Resident details', 'water', 170),
        flowNode(560, 330, 'OTP verification', '6-digit demo code', 'caution', 180),
        flowNode(810, 330, 'Pending approval', 'Admin review', 'caution', 180),
        flowNode(1060, 150, 'Resident Home', 'Home · Explore · Reports', 'safe', 170),
        flowNode(1060, 300, 'BHW Home', 'Home · Explore · Tasks', 'safe', 170),
        flowNode(1060, 450, 'Admin Overview', 'Overview · Explore · More', 'safe', 170),
      ],
      edges: [
        ['welcome', 'login', 'Sign in'],
        ['welcome', 'register', 'Get started'],
        ['register', 'otp', 'Verify'],
        ['otp', 'pending', 'New account'],
        ['login', 'resident', 'Resident'],
        ['login', 'bhw', 'BHW'],
        ['login', 'admin', 'Admin'],
        ['pending', 'resident', 'Approved'],
        ['pending', 'bhw', 'Approved'],
      ],
      ids: ['welcome', 'login', 'register', 'otp', 'pending', 'resident', 'bhw', 'admin'],
    },
    {
      file: 'Resident_Flow',
      title: 'Resident flow',
      subtitle: 'Home, Explore, report review and success, My Reports, alerts, profile, and shared detail screens.',
      nodes: [
        flowNode(80, 300, 'Resident Home', 'Activity + quick actions', 'safe', 176),
        flowNode(310, 130, 'Explore', 'Search + category chips', 'water', 176),
        flowNode(310, 220, 'My Reports', 'Manage submitted reports', 'water', 176),
        flowNode(310, 310, 'Report form', 'Photo + landmark', 'water', 176),
        flowNode(310, 400, 'Alerts', 'Advisories + outages', 'water', 176),
        flowNode(310, 490, 'Profile', 'Account + preferences', 'water', 176),
        flowNode(310, 580, 'Water map', 'Sources + stations', 'water', 176),
        flowNode(560, 310, 'Review report', 'Step 2 of 2', 'caution', 180),
        flowNode(560, 400, 'Source detail', 'QR + test history', 'caution', 180),
        flowNode(560, 490, 'Station detail', 'Permit + inspections', 'caution', 180),
        flowNode(560, 580, 'Advisories', 'Boil-water notices', 'caution', 180),
        flowNode(810, 130, 'Report success', 'Ticket + summary', 'safe', 176),
        flowNode(810, 220, 'Incident detail', 'Timeline + updates', 'caution', 176),
        flowNode(810, 400, 'Outage board', 'Interruptions', 'neutral', 176),
        flowNode(810, 490, 'Sync center', 'Offline queue', 'neutral', 176),
        flowNode(1060, 130, 'Back to Home', 'Role home return', 'safe', 176),
      ],
      edges: [
        ['home', 'explore', 'Explore'],
        ['home', 'reports', 'My Reports'],
        ['home', 'report', 'Report'],
        ['home', 'alerts', 'Bell'],
        ['home', 'profile', 'Profile'],
        ['home', 'map', 'Water map'],
        ['explore', 'incident', 'Report'],
        ['explore', 'source', 'Source'],
        ['explore', 'station', 'Station'],
        ['explore', 'advisories', 'Advisory'],
        ['reports', 'incident', 'Open'],
        ['report', 'review', 'Review'],
        ['review', 'success', 'Confirm'],
        ['success', 'incident', 'View details'],
        ['success', 'homeReturn', 'Back to Home'],
        ['map', 'source', 'Source'],
        ['map', 'station', 'Station'],
        ['alerts', 'advisories', 'Advisory'],
        ['alerts', 'outages', 'Outage'],
        ['profile', 'sync', 'Offline'],
      ],
      ids: ['home', 'explore', 'reports', 'report', 'alerts', 'profile', 'map', 'review', 'source', 'station', 'advisories', 'success', 'incident', 'outages', 'sync', 'homeReturn'],
    },
    {
      file: 'BHW_Flow',
      title: 'BHW flow',
      subtitle: 'Field home, Explore, assigned tasks, QR scanning, source tests, and station inspections.',
      nodes: [
        flowNode(80, 300, 'BHW Home', 'Tasks + due tests', 'safe', 176),
        flowNode(310, 130, 'Explore', 'Search + category chips', 'water', 176),
        flowNode(310, 220, 'My tasks', 'Assigned reports', 'water', 176),
        flowNode(310, 310, 'Scan source QR', 'Camera + manual code', 'water', 176),
        flowNode(310, 400, 'Profile', 'Account + field tools', 'water', 176),
        flowNode(310, 490, 'Water sources', 'Status board', 'water', 176),
        flowNode(310, 580, 'Sanitation', 'Purok scores', 'water', 176),
        flowNode(560, 220, 'Incident detail', 'Verify + update', 'caution', 180),
        flowNode(560, 310, 'Source test', 'pH + turbidity', 'caution', 180),
        flowNode(560, 400, 'Source detail', 'QR + history', 'caution', 180),
        flowNode(560, 490, 'Sanitation survey', 'Household checklist', 'caution', 180),
        flowNode(560, 580, 'Health watch', 'Cases by purok', 'caution', 180),
        flowNode(810, 130, 'Advisories', 'Barangay notices', 'neutral', 176),
        flowNode(810, 220, 'Station detail', 'Permit + compliance', 'neutral', 176),
        flowNode(810, 310, 'Station inspection', 'Checklist + photo', 'neutral', 176),
        flowNode(810, 400, 'Sync center', 'Queue + retry', 'neutral', 176),
        flowNode(810, 490, 'Back to Home', 'Role home return', 'safe', 176),
        flowNode(810, 580, 'Health case', 'Log a case', 'neutral', 176),
      ],
      edges: [
        ['home', 'explore', 'Explore'],
        ['home', 'tasks', 'Tasks'],
        ['home', 'scan', 'Scan'],
        ['home', 'profile', 'Profile'],
        ['home', 'sources', 'Sources'],
        ['home', 'sanitation', 'Surveys'],
        ['explore', 'incident', 'Report'],
        ['explore', 'sourceDetail', 'Source'],
        ['explore', 'station', 'Station'],
        ['explore', 'advisories', 'Advisory'],
        ['tasks', 'incident', 'Open'],
        ['scan', 'test', 'Test'],
        ['scan', 'sourceDetail', 'Lookup'],
        ['sources', 'sourceDetail', 'Open'],
        ['sanitation', 'survey', 'New survey'],
        ['health', 'healthCase', 'Log case'],
        ['sourceDetail', 'station', 'Station'],
        ['station', 'inspection', 'Inspect'],
        ['inspection', 'sync', 'Save offline'],
        ['profile', 'sync', 'Offline'],
      ],
      ids: ['home', 'explore', 'tasks', 'scan', 'profile', 'sources', 'sanitation', 'incident', 'test', 'sourceDetail', 'survey', 'health', 'advisories', 'station', 'inspection', 'sync', 'homeReturn', 'healthCase'],
    },
    {
      file: 'Admin_Flow',
      title: 'Admin flow',
      subtitle: 'Command overview, Explore, incident triage, reports, user approvals, and barangay settings.',
      nodes: [
        flowNode(80, 300, 'Admin Overview', 'Command center', 'safe', 176),
        flowNode(310, 130, 'Explore', 'Search + category chips', 'water', 176),
        flowNode(310, 220, 'Incidents', 'Verify + assign', 'water', 176),
        flowNode(310, 310, 'Reports', 'Analytics + export', 'water', 176),
        flowNode(310, 400, 'Users', 'Approve + suspend', 'water', 176),
        flowNode(310, 490, 'More', 'Admin account', 'water', 176),
        flowNode(310, 580, 'Sources', 'Status board', 'water', 176),
        flowNode(560, 220, 'Incident detail', 'Status + cancellation', 'caution', 180),
        flowNode(560, 310, 'Summary PDF', 'Share report', 'caution', 180),
        flowNode(560, 400, 'Add staff', 'BHW / admin account', 'caution', 180),
        flowNode(560, 490, 'Barangay settings', 'Thresholds + SMS', 'caution', 180),
        flowNode(560, 580, 'Source detail', 'QR + tests', 'caution', 180),
        flowNode(810, 130, 'Advisories', 'Publish notice', 'neutral', 176),
        flowNode(810, 220, 'Outage board', 'Post interruption', 'neutral', 176),
        flowNode(810, 310, 'Sanitation', 'Purok scores', 'neutral', 176),
        flowNode(810, 400, 'Health watch', 'Cases + risk', 'neutral', 176),
        flowNode(810, 490, 'Back to Overview', 'Role home return', 'safe', 176),
        flowNode(810, 580, 'People', 'Residents + BHW', 'neutral', 176),
      ],
      edges: [
        ['overview', 'explore', 'Explore'],
        ['overview', 'incidents', 'Review'],
        ['overview', 'reports', 'Reports'],
        ['overview', 'users', 'Approve'],
        ['overview', 'more', 'More'],
        ['overview', 'sources', 'Sources'],
        ['explore', 'incident', 'Report'],
        ['explore', 'sourceDetail', 'Source'],
        ['explore', 'advisories', 'Advisory'],
        ['explore', 'outages', 'Outage'],
        ['explore', 'people', 'People'],
        ['incidents', 'incident', 'Open'],
        ['reports', 'pdf', 'Export'],
        ['users', 'addStaff', 'Add'],
        ['more', 'settings', 'Settings'],
        ['sources', 'sourceDetail', 'Open'],
        ['settings', 'advisories', 'Publish'],
        ['settings', 'outages', 'Post'],
        ['settings', 'sanitation', 'Survey'],
        ['settings', 'health', 'Cases'],
      ],
      ids: ['overview', 'explore', 'incidents', 'reports', 'users', 'more', 'sources', 'incident', 'pdf', 'addStaff', 'settings', 'sourceDetail', 'advisories', 'outages', 'sanitation', 'health', 'homeReturn', 'people'],
    },
    {
      file: 'Explore_Flow',
      title: 'Explore & search flow',
      subtitle: 'Role home → Explore → search, chips, grouped results, and role-scoped detail screens.',
      nodes: [
        flowNode(80, 300, 'Role home', 'Resident / BHW / Admin', 'safe', 176),
        flowNode(310, 300, 'Explore tab', 'Shared screen', 'water', 176),
        flowNode(310, 410, 'Empty state', 'No matches + clear filters', 'neutral', 176),
        flowNode(560, 140, 'Search bar', 'Ticket, name, place, keyword', 'water', 180),
        flowNode(560, 230, 'Category chips', 'All · Reports · Sources', 'water', 180),
        flowNode(560, 320, 'Grouped results', 'Reports · Sources · Stations', 'water', 180),
        flowNode(810, 140, 'Reports', 'Incident results', 'caution', 176),
        flowNode(810, 230, 'Water sources', 'Source results', 'caution', 176),
        flowNode(810, 320, 'Stations', 'Refilling results', 'caution', 176),
        flowNode(810, 410, 'Advisories', 'Barangay notices', 'caution', 176),
        flowNode(810, 500, 'Outages', 'Interruption results', 'caution', 176),
        flowNode(810, 590, 'People', 'Admin only', 'caution', 176),
        flowNode(1060, 140, 'Incident detail', 'Open a report', 'neutral', 176),
        flowNode(1060, 230, 'Source detail', 'QR + history', 'neutral', 176),
        flowNode(1060, 320, 'Station detail', 'Permit + inspections', 'neutral', 176),
      ],
      edges: [
        ['home', 'explore', 'Explore tab'],
        ['explore', 'search', 'Type keyword'],
        ['explore', 'chips', 'Filter'],
        ['explore', 'grouped', 'All'],
        ['explore', 'empty', 'No matches'],
        ['grouped', 'reports', 'Reports'],
        ['grouped', 'sources', 'Sources'],
        ['grouped', 'stations', 'Stations'],
        ['grouped', 'advisories', 'Advisories'],
        ['grouped', 'outages', 'Outages'],
        ['grouped', 'people', 'Admin'],
        ['reports', 'incident', 'Open'],
        ['sources', 'sourceDetail', 'Open'],
        ['stations', 'stationDetail', 'Open'],
      ],
      ids: ['home', 'explore', 'empty', 'search', 'chips', 'grouped', 'reports', 'sources', 'stations', 'advisories', 'outages', 'people', 'incident', 'sourceDetail', 'stationDetail'],
    },
    {
      file: 'Report_Flow',
      title: 'Report submission flow',
      subtitle: 'Report form → review and confirm → submit → success ticket → detail or My Reports.',
      nodes: [
        flowNode(80, 300, 'Report tab', 'Resident only', 'safe', 176),
        flowNode(310, 140, 'Photo + GPS', 'Attachment + location', 'water', 176),
        flowNode(310, 300, 'Report form', 'Title + description + landmark', 'water', 176),
        flowNode(310, 460, 'Offline queue', 'Saved on device', 'caution', 176),
        flowNode(560, 300, 'Review & confirm', 'Step 2 of 2', 'water', 180),
        flowNode(810, 300, 'Submitting', 'Validating + ticket', 'water', 176),
        flowNode(810, 460, 'Report success', 'Ticket + summary', 'safe', 176),
        flowNode(1060, 300, 'Incident detail', 'View report details', 'neutral', 176),
        flowNode(1060, 460, 'Back to Home', 'Role home return', 'safe', 176),
        flowNode(1060, 590, 'My Reports', 'Track updates', 'neutral', 176),
      ],
      edges: [
        ['reportTab', 'form', 'Open'],
        ['photo', 'form', 'Attach'],
        ['form', 'review', 'Review report'],
        ['review', 'form', 'Edit details'],
        ['review', 'submitting', 'Confirm & submit'],
        ['submitting', 'success', 'Ticket created'],
        ['offline', 'success', 'Syncs later'],
        ['success', 'incident', 'View details'],
        ['success', 'home', 'Back to Home'],
        ['success', 'reports', 'My Reports'],
        ['home', 'reports', 'Track'],
      ],
      ids: ['reportTab', 'photo', 'form', 'offline', 'review', 'submitting', 'success', 'incident', 'home', 'reports'],
    },
    {
      file: 'Shared_Screens_Flow',
      title: 'Shared screen map',
      subtitle: 'Screens reachable from multiple roles through the shared route group.',
      nodes: [
        flowNode(80, 300, 'Role home', 'Resident / BHW / Admin', 'safe', 190),
        flowNode(340, 120, 'Explore', 'Shared search', 'water', 176),
        flowNode(340, 210, 'Rate water', 'Resident', 'water', 176),
        flowNode(340, 300, 'Incident detail', 'All roles', 'water', 176),
        flowNode(340, 390, 'Notifications', 'All roles', 'water', 176),
        flowNode(340, 480, 'Water sources', 'All roles', 'water', 176),
        flowNode(340, 570, 'Stations', 'All roles', 'water', 176),
        flowNode(610, 300, 'Outages', 'All roles', 'caution', 176),
        flowNode(610, 390, 'Sanitation', 'All roles', 'caution', 176),
        flowNode(610, 480, 'Health watch', 'All roles', 'caution', 176),
        flowNode(610, 570, 'Advisories', 'All roles', 'caution', 176),
        flowNode(880, 300, 'Source detail', 'Shared', 'neutral', 176),
        flowNode(880, 390, 'Station detail', 'Shared', 'neutral', 176),
        flowNode(880, 480, 'Sanitation survey', 'BHW / Admin', 'neutral', 176),
        flowNode(880, 570, 'Admin settings', 'Admin', 'neutral', 176),
      ],
      edges: [
        ['home', 'explore', 'All'],
        ['home', 'rate', 'Resident'],
        ['home', 'incident', 'All'],
        ['home', 'alerts', 'All'],
        ['home', 'sources', 'All'],
        ['home', 'stations', 'All'],
        ['explore', 'incident', 'Open'],
        ['explore', 'sourceDetail', 'Open'],
        ['explore', 'stationDetail', 'Open'],
        ['explore', 'outages', 'Open'],
        ['explore', 'advisories', 'Open'],
        ['sources', 'sourceDetail', 'Open'],
        ['stations', 'stationDetail', 'Open'],
        ['sanitation', 'survey', 'New'],
        ['home', 'settings', 'Admin'],
      ],
      ids: ['home', 'explore', 'rate', 'incident', 'alerts', 'sources', 'stations', 'outages', 'sanitation', 'health', 'advisories', 'sourceDetail', 'stationDetail', 'survey', 'settings'],
    },
  ];
}

// The flow builder above keeps readable ids; this small helper rewrites the
// edge ids to actual node ids after construction.
function buildFlowsFinal() {
  const raw = buildFlows();
  return raw.map((flow) => {
    // buildFlows has already replaced nodes with flow.ids order, and edges use
    // ids that are not in the map because node ids were lost. Rebuild from the
    // original arrays is simpler: attach ids back in order.
    const nodes = flow.nodes.map((node, index) => ({ ...node, id: flow.ids[index] }));
    return { ...flow, nodes };
  });
}

export function generate() {
  const generated = { screens: [], flows: [] };

  // Directories
  [
    path.join(FIGMA, '00_Project'),
    path.join(FIGMA, '01_Tokens'),
    path.join(FIGMA, '02_Components'),
    path.join(FIGMA, '03_Screens', 'Light'),
    path.join(FIGMA, '03_Screens', 'Dark'),
    path.join(FIGMA, '04_Flows'),
    path.join(FIGMA, '05_Assets', 'App Assets'),
    path.join(FIGMA, '05_Assets', 'Fonts'),
    path.join(FIGMA, '05_Assets', 'Icons'),
    path.join(FIGMA, '06_Figma_Plugin'),
    path.join(FIGMA, '07_Review'),
    path.join(WIRE, '00_Project'),
    path.join(WIRE, '01_Wireframes'),
    path.join(WIRE, '02_Flows'),
    path.join(WIRE, '03_Components'),
    path.join(WIRE, '04_Assets'),
    path.join(WIRE, '05_Review'),
  ].forEach(ensure);

  // Copy source assets without touching the Expo project.
  copyDirectory(path.join(MOBILE, 'assets'), path.join(FIGMA, '05_Assets', 'App Assets'));
  copy(FONT_PATH, path.join(FIGMA, '05_Assets', 'Fonts', 'Ionicons.ttf'));
  copy(GLYPH_PATH, path.join(FIGMA, '05_Assets', 'Fonts', 'Ionicons.glyphmap.json'));
  copy(path.join(MOBILE, 'assets', 'icon.png'), path.join(WIRE, '04_Assets', 'app-icon.png'));
  copy(FONT_PATH, path.join(WIRE, '04_Assets', 'Ionicons.ttf'));
  copy(path.join(MOBILE, 'assets', 'icon.png'), path.join(FIGMA, '07_Review', 'app-icon.png'));

  // Screen files
  SCREENS.forEach((spec, index) => {
    const lightSvg = screenSvg(spec, 'light');
    const darkSvg = screenSvg(spec, 'dark');
    const wireSvg = screenSvg(spec, 'wire');
    write(path.join(FIGMA, '03_Screens', 'Light', `${spec.file}.svg`), lightSvg);
    write(path.join(FIGMA, '03_Screens', 'Dark', `${spec.file}.svg`), darkSvg);
    write(path.join(WIRE, '01_Wireframes', `${spec.file}.svg`), wireSvg);
    generated.screens.push({
      id: spec.id,
      order: index + 1,
      title: spec.title,
      role: spec.role,
      roleLabel: ROLE_LABEL[spec.role] ?? spec.role,
      file: spec.file,
      light: `03_Screens/Light/${spec.file}.svg`,
      dark: `03_Screens/Dark/${spec.file}.svg`,
      wire: `01_Wireframes/${spec.file}.svg`,
    });
  });

  // Component sheets
  write(path.join(FIGMA, '02_Components', 'Component_Library_Light.svg'), renderComponentSheet('light'));
  write(path.join(FIGMA, '02_Components', 'Component_Library_Dark.svg'), renderComponentSheet('dark'));
  write(path.join(WIRE, '03_Components', 'Component_Library_Wireframe.svg'), renderComponentSheet('wire'));
  write(path.join(FIGMA, '05_Assets', 'Icons', 'Ionicons_Icon_Sheet.svg'), renderIconSheet());

  // Flows
  const flows = buildFlowsFinal();
  flows.forEach((flow) => {
    const flowRole = flow.file.startsWith('Admin')
      ? 'admin'
      : flow.file.startsWith('BHW')
        ? 'bhw'
        : flow.file.startsWith('Resident') || flow.file.startsWith('Report')
          ? 'resident'
          : flow.file.startsWith('Explore') || flow.file.startsWith('Shared')
            ? 'shared'
            : 'auth';
    const svg = renderFlow(flow.title, flow.subtitle, flow.nodes, flow.edges, ROLE_COLOR[flowRole]);
    write(path.join(FIGMA, '04_Flows', `${flow.file}.svg`), svg);
    write(path.join(WIRE, '02_Flows', `${flow.file}.svg`), svg);
    generated.flows.push({ file: flow.file, title: flow.title, subtitle: flow.subtitle });
  });

  // Covers
  write(
    path.join(FIGMA, '07_Review', '00_Cover.svg'),
    renderCover(glyphs, {
      title: 'WaterTrack',
      subtitle: 'Mobile UI/UX Design',
      suffix: 'Figma Design',
    }),
  );
  write(
    path.join(WIRE, '05_Review', '00_Cover.svg'),
    renderCover(glyphs, {
      title: 'WaterTrack',
      subtitle: 'Mobile Wireframe V2',
      suffix: 'Wireframe V2',
    }),
  );

  // Tokens
  const tokens = {
    name: 'WaterTrack Mobile',
    version: '1.0.0',
    source: 'D:/TRICODYN/mobile',
    reference: 'Expo SDK 58 · React Native 0.88.1',
    frame: { width: W, height: H, borderRadius: 0 },
    typography: TYPOGRAPHY,
    spacing: SPACING,
    radii: RADII,
    fonts: {
      body: 'System (iOS: SF Pro / Android: Roboto). Figma reference: Inter.',
      mono: 'Menlo / monospace',
      icons: 'Ionicons.ttf',
    },
    colors: { light, dark, wireframe: wire },
    components: {
      card: { radius: 16, borderWidth: 1, padding: 16, shadow: '0 4 12 rgba(15,31,46,0.10)' },
      button: { radius: 12, heights: { sm: 38, md: 46, lg: 54 }, fontSizes: { sm: 13, md: 14, lg: 16 } },
      input: { radius: 12, minHeight: 46, multilineMinHeight: 104 },
      badge: { radius: 999, height: 22 },
      chip: { radius: 999, height: 34 },
      header: { height: 64, topSafeArea: 47 },
      tabBar: { height: 83, items: { resident: 5, bhw: 5, admin: 6 }, labelSizes: { five: 10, six: 9 } },
      screen: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
    },
  };
  write(path.join(FIGMA, '01_Tokens', 'watertrack.tokens.json'), JSON.stringify(tokens, null, 2));
  write(path.join(FIGMA, '01_Tokens', 'Typography.md'), renderTypographyDoc());
  write(path.join(FIGMA, '00_Project', 'Screen_Inventory.md'), renderScreenInventory(generated.screens));
  write(path.join(FIGMA, '00_Project', 'Project_Overview.md'), renderProjectOverview(generated.screens));
  write(path.join(FIGMA, '00_Project', 'Navigation_Map.md'), renderNavigationMap());
  write(path.join(FIGMA, '00_Project', 'Fidelity_Notes.md'), renderFidelityNotes());
  write(path.join(FIGMA, '02_Components', 'Component_Specs.md'), renderComponentSpecs());
  write(path.join(FIGMA, 'README.md'), renderReadme(generated.screens, generated.flows));
  write(path.join(FIGMA, '06_Figma_Plugin', 'README.md'), renderPluginReadme());
  write(path.join(FIGMA, '05_Assets', 'Icons', 'README.md'), renderIconsReadme());
  write(path.join(FIGMA, '07_Review', 'index.html'), renderGallery(generated.screens, 'figma', generated.flows));

  write(path.join(WIRE, '00_Project', 'Wireframe_Scope.md'), renderWireframeScope());
  write(path.join(WIRE, '00_Project', 'Screen_Inventory.md'), renderWireScreenInventory(generated.screens));
  write(path.join(WIRE, '00_Project', 'Navigation_Flow.md'), renderNavigationMap());
  write(path.join(WIRE, 'README.md'), renderWireframeReadme(generated.screens, generated.flows));
  write(path.join(WIRE, '05_Review', 'index.html'), renderGallery(generated.screens, 'wire', generated.flows));

  // Manifest
  write(
    path.join(FIGMA, '00_Project', 'screen-manifest.json'),
    JSON.stringify(
      {
        project: 'WaterTrack Mobile',
        source: 'Expo Go app at D:/TRICODYN/mobile',
        frame: { width: W, height: H },
        screens: generated.screens,
        flows: generated.flows,
        assets: {
          appIcons: '05_Assets/App Assets',
          fonts: '05_Assets/Fonts',
          icons: '05_Assets/Icons',
        },
      },
      null,
      2,
    ),
  );

  // Figma plugin (embedded SVGs so it works without local file access).
  write(path.join(FIGMA, '06_Figma_Plugin', 'manifest.json'), JSON.stringify({
    name: 'WaterTrack Design Importer',
    id: 'watertrack-design-importer',
    api: '1.0.0',
    main: 'code.js',
    editorType: ['figma'],
  }, null, 2));
  write(path.join(FIGMA, '06_Figma_Plugin', 'code.js'), renderPluginCode(generated));
  write(path.join(FIGMA, '06_Figma_Plugin', 'README.md'), renderPluginReadme());

  return generated;
}

function renderTypographyDoc() {
  return `# Typography

WaterTrack uses the platform system font through React Native's \`Platform.select\`:

- iOS: \`System\` (SF Pro)
- Android: \`sans-serif\` (Roboto)
- Web/default: \`System\`

For the Figma design files, **Inter** is used as a cross-platform stand-in because it is available in Figma and closely matches the metrics of SF Pro / Roboto. If you need platform-exact typography, switch the text styles to **SF Pro Text** on macOS or **Roboto** on Windows/Android.

| Token | Size | Line height | Weight | Letter spacing | Usage |
| --- | ---: | ---: | ---: | ---: | --- |
${TYPOGRAPHY.map((token) => `| \`${token.name}\` | ${token.size} | ${token.line} | ${token.weight} | ${token.letterSpacing} | ${token.name === 'h1' ? 'Auth hero, large headings' : token.name === 'h2' ? 'Card heroes, section heroes' : token.name === 'h3' ? 'Card titles, header title' : token.name === 'body' ? 'Body copy' : token.name === 'small' ? 'Supporting copy' : token.name === 'caption' ? 'Uppercase metadata' : token.name === 'label' ? 'Buttons, labels, chips' : 'Codes, numeric values'} |`).join('\n')}

## Type rules

- Headings use **800** weight and negative tracking for a compact, civic-tech feel.
- Captions are **11 px / 700 / 0.5 tracking / uppercase**.
- Labels are **12 px / 700** and are used for buttons, badges, and field labels.
- Numeric values use the same system stack; monospace is reserved for QR tokens and technical codes.
- Do not introduce new font families. The mobile app intentionally uses system fonts.
`;
}

function renderScreenInventory(screens) {
  const groups = ['Auth', 'Resident', 'BHW', 'Admin', 'Shared'];
  return `# Screen inventory

All screens reflect the existing Expo Go app at \`D:/TRICODYN/mobile\`. The app and this package were updated together for the latest resident reporting feedback.

${groups
  .map((group) => {
    const rows = screens.filter((screen) => screen.roleLabel === group);
    if (!rows.length) return '';
    return `## ${group} (${rows.length})

| # | Screen | File | Light | Dark |
| ---: | --- | --- | --- | --- |
${rows.map((screen) => `| ${screen.order} | ${screen.title} | \`${screen.file}.svg\` | [Light](${screen.light}) | [Dark](${screen.dark}) |`).join('\n')}
`;
  })
  .join('\n')}

## Frame size

Every screen is **390 × 844 px** (iPhone 14/15 reference). Shared stack screens use a 64 px header with a back button and no tab bar. Role tab screens use role-aware bottom navigation: **Resident (5) · BHW (5) · Admin (6)**.
`;
}

function renderWireScreenInventory(screens) {
  const groups = ['Auth', 'Resident', 'BHW', 'Admin', 'Shared'];
  return `# Wireframe V2 · screen inventory

${groups
  .map((group) => {
    const rows = screens.filter((screen) => screen.roleLabel === group);
    if (!rows.length) return '';
    return `## ${group} (${rows.length})

| # | Screen | File |
| ---: | --- | --- |
${rows.map((screen) => `| ${screen.order} | ${screen.title} | \`${screen.file}.svg\` |`).join('\n')}
`;
  })
  .join('\n')}

All wireframes use the same 390 × 844 frame and the same content hierarchy as the high-fidelity screens.
`;
}

function renderProjectOverview(screens) {
  const counts = ['Auth', 'Resident', 'BHW', 'Admin', 'Shared'].map((group) => [group, screens.filter((screen) => screen.roleLabel === group).length]);
  return `# WaterTrack · Figma Design

## Purpose

This folder recreates the current WaterTrack Expo Go mobile app as a Figma-ready UI/UX design package. The Expo project at \`D:/TRICODYN/mobile\` is the source of truth for these screens.

## What is preserved

- The exact light and dark color palettes from \`src/theme/colors.ts\`.
- The type scale from \`src/components/ui/AppText.tsx\`.
- The component geometry for cards, buttons, inputs, badges, chips, headers, and tab bars.
- The existing role structure: Resident, BHW, Admin, Auth, and Shared.
- The role-aware tab bars: Resident Home · Explore · My Reports · Report · Profile; BHW Home · Explore · Tasks · Scan · Profile; Admin Overview · Explore · Incidents · Reports · Users · More.
- The shared Explore screen and the two-step report flow (form → review → success).
- The existing demo data language, including purok names, source names, incident ticket numbers, advisories, and station names.

## Screen count

| Group | Screens |
| --- | ---: |
${counts.map(([group, count]) => `| ${group} | ${count} |`).join('\n')}
| **Total** | **${screens.length}** |

Each screen has a **light**, **dark**, and **wireframe** version. The high-fidelity frames are in \`03_Screens/Light\` and \`03_Screens/Dark\`; the wireframes are in \`../Wireframe V2/01_Wireframes\`.

## Fidelity notes

- Frames are **390 × 844** to match the mobile viewport used by the Expo app.
- Long screens are represented as their visible viewport; the Expo app scrolls the remaining content.
- Icons are embedded as vector paths generated from the exact Ionicons glyphs used by the app, so they render without installing a font. The TTF and glyph map are still included for reference and future editing.
- Text uses **Inter** in the Figma files as a cross-platform stand-in for the platform system font. The app itself still uses the system font.
- The design is static; navigation is documented as flow diagrams and a screen map, not as a clickable Figma prototype.

## Recommended review order

1. \`07_Review/index.html\` — browser gallery of every screen.
2. \`07_Review/00_Cover.svg\` — cover/presentation frame.
3. \`03_Screens/Light\` — high-fidelity light screens.
4. \`03_Screens/Dark\` — high-fidelity dark screens.
5. \`02_Components\` — component library.
6. \`04_Flows\` — navigation flows.
7. \`06_Figma_Plugin\` — one-click Figma importer.
`;
}

function renderFidelityNotes() {
  return `# Fidelity notes

## Source of truth

The Expo Go app in \`D:/TRICODYN/mobile\` is the source of truth. The design package was generated from the actual screen code, theme tokens, seed data, labels, and navigation structure.

## Colors

Light and dark palettes are copied 1:1 from \`src/theme/colors.ts\`. The wireframe palette is a grayscale derivative for structural review only.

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

The design uses the same Ionicons names as the app. Every icon is embedded as a vector path generated from the real Ionicons glyph, so no font installation is required to view or import the screens. The full TTF, glyph map, and generated path data are included in \`05_Assets/Fonts\` for reference and future edits. The icon inventory sheet is in \`05_Assets/Icons/Ionicons_Icon_Sheet.svg\`.

## What is intentionally not included

- No native \`.fig\` binary is generated outside Figma. Figma does not expose a public offline \`.fig\` writer. Import the SVGs or run the included Figma plugin instead.
- No interactive prototype links are embedded in the SVGs. Use Figma prototyping after import if you need clickable review.
- No new features, screens, colors, or components were introduced.
`;
}

function renderComponentSpecs() {
  return `# Component specs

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
`;
}

function renderNavigationMap() {
  return `# Navigation map

The Expo app uses Expo Router with protected route groups. The root \`Stack.Protected\` guard redirects each role to its home screen and sends unauthenticated users to the auth group.

## Auth

\`\`\`mermaid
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
\`\`\`

## Resident tabs

\`\`\`mermaid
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
\`\`\`

The resident tab bar is **Home · Explore · My Reports · Report · Profile**. Alerts is a stack screen reached from the header bell.

## BHW tabs

\`\`\`mermaid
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
\`\`\`

The BHW tab bar is **Home · Explore · Tasks · Scan · Profile**. BHW alerts is a stack screen reached from the header bell.

## Admin tabs

\`\`\`mermaid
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
\`\`\`

The admin tab bar is **Overview · Explore · Incidents · Reports · Users · More**.

## Explore and report

**Explore** is one shared \`ExploreScreen\` rendered by three thin role routes. It uses the same search bar, category chips, grouped results, and empty state for every role; selectors scope the data to the signed-in resident, BHW purok, or the whole barangay for admins. The flow is: role home → Explore → search/chips → grouped results (Reports, Tasks, Water sources, Stations, Advisories, Outages, People) → role-appropriate detail screen.

**Report** is a resident-only two-step flow inside \`ReportIncidentScreen\`: form (photo, GPS, landmark, title, description) → review & confirm → \`submitIncident\` → shared \`ReportSuccessScreen\` with the generated ticket number. The success screen links to the incident detail and back to Home.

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

SVG versions of these flows are in \`04_Flows\`. The Wireframe V2 folder contains the same flows in \`02_Flows\`.
`;
}

function renderReadme(screens, flows) {
  return `# WaterTrack · Figma Design

This folder is the Figma-ready UI/UX package for the WaterTrack Expo Go application. It mirrors the current app, including the resident Home dashboard, report management, authentication, and shared detail screens.

## Quick start

### Option A — Import the SVGs directly

1. Open Figma.
2. Create a new design file named **WaterTrack Mobile**.
3. Drag the files from \`03_Screens/Light\` into the canvas. Figma imports each SVG as an editable frame.
4. Repeat for \`03_Screens/Dark\`.
5. Drag \`02_Components/Component_Library_Light.svg\` and \`Component_Library_Dark.svg\` onto a separate page.
6. Drag the files from \`04_Flows\` onto a \`Flows\` page.
7. Icons are embedded as vector paths, so no font installation is needed. The TTF in \`05_Assets/Fonts\` is included for reference and future icon edits.

### Option B — Use the included Figma plugin (recommended)

1. Open Figma desktop.
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select \`06_Figma_Plugin/manifest.json\`.
4. Run **WaterTrack Design Importer** from **Plugins → Development**.
5. The plugin creates pages for light screens, dark screens, wireframes, components, flows, and the cover, and places every frame in a grid.

The plugin embeds the SVGs, so it does not need access to this folder at runtime.

### Option C — Review in the browser

Open \`07_Review/index.html\` in a browser. Every screen is displayed in a responsive gallery with links to the SVG source.

## Folder structure

\`\`\`text
Figma Design/
  00_Project/        Project overview, screen inventory, navigation map, manifest
  01_Tokens/         Color/type/spacing JSON and typography guide
  02_Components/     Light + dark component library and component specs
  03_Screens/
    Light/           ${SCREENS.length} high-fidelity light screens
    Dark/            ${SCREENS.length} high-fidelity dark screens
  04_Flows/          Auth, resident, BHW, admin, explore, report, and shared navigation flows
  05_Assets/
    App Assets/      App icon, splash, Android adaptive icons, favicon
    Fonts/           Ionicons.ttf, glyph map, and vector path data
    Icons/           Ionicons icon inventory sheet
  06_Figma_Plugin/   One-click Figma importer
  07_Review/         Cover and browser gallery
\`\`\`

## Screen coverage

- **Auth:** Welcome, Login, Register, OTP, Forgot Password, Pending Approval
- **Resident:** Home, Explore, My Reports, Report (form + review), Alerts, Profile, Explore empty
- **BHW:** Home, Explore, Tasks, Scan QR, Alerts, Profile
- **Admin:** Overview, Explore, Incidents, Reports, Users, More
- **Shared:** Report Success, Rate Water, Incident Detail, Notifications, Water Sources, Source Detail, Refilling Stations, Station Detail, Outage Board, Sanitation, Sanitation Survey, Health Watch, Advisories, Sync Center, Purok Map, Admin Settings, Source Test, Station Inspection

Total: **${screens.length} unique screens**, each in **light**, **dark**, and **wireframe**.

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

Figma does not expose a public offline writer for its native \`.fig\` binary. This package therefore ships **SVG design files** (importable as editable Figma frames) plus a **Figma plugin** that builds the pages automatically. After import, save the file in Figma as \`.fig\` if you need the native binary.

## Flows

${flows.map((flow) => `- ${flow.title} — \`04_Flows/${flow.file}.svg\``).join('\n')}

## Preservation statement

The app and this design package were updated together to match the implemented Expo app: the role-aware tab bars (Resident 5, BHW 5, Admin 6), the shared Explore screen with grouped results and an empty state, the resident report form → review → success flow, the refreshed Home dashboards with activity stat strips and quick actions, and the Profile/More appearance, language, notification, and Help & support sections. Colors, shared components, demo data, and existing stack screens are preserved. Alerts remain available from the header bell even though they are no longer tabs.
`;
}

function renderPluginReadme() {
  return `# WaterTrack Design Importer · Figma plugin

This development plugin builds the complete WaterTrack design inside Figma from embedded SVG frames.

## Install

1. Open **Figma desktop** (development plugins are not installed from the browser).
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select \`manifest.json\` from this folder.
4. Run **Plugins → Development → WaterTrack Design Importer**.

## What it creates

- **WaterTrack · Cover**
- **WaterTrack · Light Screens** — ${SCREENS.length} frames in a 4-column grid
- **WaterTrack · Dark Screens** — ${SCREENS.length} frames
- **WaterTrack · Wireframes** — ${SCREENS.length} grayscale frames
- **WaterTrack · Components** — light/dark component sheets and icon inventory
- **WaterTrack · Flows** — ${buildFlowsFinal().length} navigation flow diagrams

Each frame is named after its screen and placed with a label above it.

## Fonts

Icons are embedded in the imported SVG frames as vector paths, so the plugin does not require Ionicons to be installed. Text uses **Inter**, which is available in Figma by default. The TTF in \`../05_Assets/Fonts\` is included for reference only.

## Notes

- The plugin is a design importer, not a prototype builder. It does not add clickable interactions.
- Frames are created with \`figma.createNodeFromSvg\`, so they are editable in Figma.
- If you run the plugin more than once, it creates additional pages rather than deleting existing work.
`;
}

function renderIconsReadme() {
  return `# Icons & images

## Ionicons

The Expo app uses \`@expo/vector-icons/Ionicons\`. The design screens use the exact icon shapes converted to vector paths, so they do not depend on a font at render time. The original font and source data are included for reference:

- \`Fonts/Ionicons.ttf\`
- \`Fonts/Ionicons.glyphmap.json\`
- \`Fonts/Ionicons.paths.json\` (generated vector path data for every Ionicon)

The icon names and glyph codes match the app. Install the TTF only if you want to edit or add icon glyphs later.

## Icon inventory

Open \`Ionicons_Icon_Sheet.svg\` for a visual inventory of the icons used across the design. The sheet is generated from the same glyph map as the app.

## App images

The original Expo app assets are copied into \`../App Assets\`:

- \`icon.png\`
- \`splash-icon.png\`
- \`favicon.png\`
- \`android-icon-background.png\`
- \`android-icon-foreground.png\`
- \`android-icon-monochrome.png\`

These files are copied, not modified. The source remains \`D:/TRICODYN/mobile/assets\`.
`;
}

function renderWireframeReadme(screens, flows) {
  return `# Wireframe V2

Wireframe V2 is the structural companion to the current WaterTrack Expo Go app. It uses the same **${screens.length} screens**, navigation, content hierarchy, and role structure as the high-fidelity design, but removes color and visual polish so layout and flow can be reviewed quickly.

## What is inside

\`\`\`text
Wireframe V2/
  00_Project/        Scope, screen inventory, navigation flow
  01_Wireframes/     ${screens.length} grayscale 390 × 844 screens
  02_Flows/          ${flows.length} navigation flow diagrams
  03_Components/     Grayscale component library
  04_Assets/         App icon reference
  05_Review/         Cover and browser gallery
\`\`\`

## How to review

Open \`05_Review/index.html\` in a browser. The gallery groups screens by role and links to each SVG.

## Frame standard

- 390 × 844
- Same 47 px status bar, 64 px header, 16 px content padding, and 83 px tab bar as the high-fidelity design
- Grayscale palette only
- No new screens or features

## Flows

${flows.map((flow) => `- ${flow.title} — \`02_Flows/${flow.file}.svg\``).join('\n')}

## Preservation statement

Wireframe V2 mirrors the same updated screens as the high-fidelity package. It is a separate review folder and does not change the app source.
`;
}

function renderWireframeScope() {
  return `# Wireframe V2 · scope

## Goal

Provide an updated, low-fidelity wireframe set that accurately represents the current WaterTrack mobile application, including the latest resident reporting updates.

## Included

- All auth, resident, BHW, admin, and shared screens.
- The role-aware tab bars: Resident (5), BHW (5), Admin (6).
- The shared Explore screen, the resident report review step, and the report success screen.
- The same shared stack screens with back headers.
- The same screen titles, subtitles, labels, and demo data.
- Navigation flow diagrams for each role plus dedicated Explore and Report flows.

## Excluded

- New features or screens.
- Redesigns or layout experiments.
- Color styling beyond grayscale structure.
- Native app changes.

## Relationship to Figma Design

\`Figma Design\` is the high-fidelity recreation. \`Wireframe V2\` is the structural review layer. Both are generated from the same screen specification, so the information architecture matches exactly.
`;
}

function renderGallery(screens, kind, flows) {
  const isWire = kind === 'wire';
  const groups = ['Auth', 'Resident', 'BHW', 'Admin', 'Shared'];
  const colors = isWire
    ? { bg: '#F7F8FA', paper: '#FFFFFF', ink: '#3B424A', muted: '#858F99', line: '#D9DEE5', water: '#87929D' }
    : { bg: '#F5F8FB', paper: '#FFFFFF', ink: '#0F1F2E', muted: '#627D98', line: '#D9E2EC', water: '#0288D1' };
  const base = isWire ? '../01_Wireframes' : '../03_Screens/Light';
  const darkBase = '../03_Screens/Dark';
  const title = isWire ? 'WaterTrack · Wireframe V2' : 'WaterTrack · Figma Design';
  const subtitle = isWire
    ? 'Grayscale structural review · 390 × 844 · all roles'
    : 'Current Expo Go app · 390 × 844 · light & dark';
  const fontPath = isWire ? '../04_Assets/Ionicons.ttf' : '../05_Assets/Fonts/Ionicons.ttf';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${title}</title>
  <style>
    @font-face { font-family: 'Ionicons'; src: url('${fontPath}') format('truetype'); font-display: swap; }
    :root { --bg:${colors.bg}; --paper:${colors.paper}; --ink:${colors.ink}; --muted:${colors.muted}; --line:${colors.line}; --water:${colors.water}; }
    * { box-sizing: border-box; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    header { padding: 48px 40px 30px; background: var(--paper); border-bottom: 1px solid var(--line); }
    .kicker { font-size: 11px; font-weight: 800; letter-spacing: 1.6px; color: var(--water); text-transform: uppercase; }
    h1 { margin: 8px 0 6px; font-size: 34px; letter-spacing: -0.8px; }
    header p { margin: 0; color: var(--muted); font-size: 15px; }
    .meta { display:flex; gap: 18px; flex-wrap: wrap; margin-top: 18px; font-size: 12px; color: var(--muted); }
    .meta b { color: var(--ink); }
    main { padding: 32px 40px 70px; max-width: 1500px; margin: 0 auto; }
    .toolbar { display:flex; gap: 10px; flex-wrap: wrap; margin-bottom: 24px; }
    .toolbar a { text-decoration:none; color:var(--muted); border:1px solid var(--line); background:var(--paper); padding:9px 14px; border-radius:999px; font-size:12px; font-weight:700; }
    .toolbar a:hover { color:var(--water); border-color:var(--water); }
    section { margin: 34px 0 0; }
    section h2 { font-size: 20px; margin: 0 0 4px; }
    section .sub { color: var(--muted); font-size: 13px; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 22px; }
    .card { background: var(--paper); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; }
    .card .thumb { display:block; background: var(--bg); padding: 12px; }
    .card img { width: 100%; height: auto; display:block; border-radius: 10px; }
    .card .label { padding: 12px 14px 14px; }
    .card .label b { display:block; font-size: 13px; }
    .card .label span { display:block; color: var(--muted); font-size: 11px; margin-top: 3px; }
    .card .links { display:flex; gap:10px; margin-top:8px; }
    .card .links a { color: var(--water); font-size: 11px; font-weight:700; text-decoration:none; }
    .note { background: var(--paper); border:1px solid var(--line); border-left:4px solid var(--water); padding:16px 18px; border-radius:12px; color:var(--muted); font-size:13px; line-height:1.6; }
    footer { padding: 30px 40px 50px; color: var(--muted); font-size: 12px; text-align:center; }
  </style>
</head>
<body>
  <header>
    <div class="kicker">${isWire ? 'Wireframe V2' : 'Figma Design'}</div>
    <h1>${title}</h1>
    <p>${subtitle}</p>
    <div class="meta">
      <span><b>${screens.length}</b> screens</span>
      <span><b>5</b> role groups</span>
      <span><b>390 × 844</b> frame</span>
      <span><b>Ionicons</b> icon set</span>
      <span><b>${flows.length}</b> flows</span>
    </div>
  </header>
  <main>
    <div class="toolbar">
      ${groups.map((group) => `<a href="#${group.toLowerCase()}">${group}</a>`).join('')}
      <a href="#flows">Flows</a>
      <a href="${isWire ? '../README.md' : '../README.md'}">README</a>
    </div>
    <div class="note">
      ${isWire
        ? 'These wireframes are structural only. They use the same screens, labels, and navigation as the current Expo Go app, including the latest resident reporting updates.'
        : 'These screens reflect the current Expo Go app. For editable Figma frames, import the SVGs or run <code>06_Figma_Plugin</code>.'}
    </div>
    ${groups
      .map((group) => {
        const rows = screens.filter((screen) => screen.roleLabel === group);
        if (!rows.length) return '';
        return `<section id="${group.toLowerCase()}">
          <h2>${group}</h2>
          <div class="sub">${rows.length} screen${rows.length === 1 ? '' : 's'}</div>
          <div class="grid">
            ${rows
              .map(
                (screen) => `<article class="card">
                  <a class="thumb" href="${base}/${screen.file}.svg" target="_blank"><img loading="lazy" src="${base}/${screen.file}.svg" alt="${screen.title}"/></a>
                  <div class="label">
                    <b>${screen.title}</b>
                    <span>${screen.file}.svg</span>
                    <div class="links">
                      <a href="${base}/${screen.file}.svg" target="_blank">${isWire ? 'Open' : 'Light'}</a>
                      ${isWire ? '' : `<a href="${darkBase}/${screen.file}.svg" target="_blank">Dark</a>`}
                    </div>
                  </div>
                </article>`,
              )
              .join('')}
          </div>
        </section>`;
      })
      .join('')}
    <section id="flows">
      <h2>Navigation flows</h2>
      <div class="sub">${flows.length} role and shared flows</div>
      <div class="grid">
        ${flows
          .map(
            (flow) => `<article class="card">
              <a class="thumb" href="${isWire ? '../02_Flows' : '../04_Flows'}/${flow.file}.svg" target="_blank"><img loading="lazy" src="${isWire ? '../02_Flows' : '../04_Flows'}/${flow.file}.svg" alt="${flow.title}"/></a>
              <div class="label"><b>${flow.title}</b><span>${flow.file}.svg</span></div>
            </article>`,
          )
          .join('')}
      </div>
    </section>
    <section>
      <h2>Components</h2>
      <div class="sub">Shared primitives and tokens</div>
      <div class="grid">
        <article class="card"><a class="thumb" href="${isWire ? '../03_Components/Component_Library_Wireframe.svg' : '../02_Components/Component_Library_Light.svg'}" target="_blank"><img loading="lazy" src="${isWire ? '../03_Components/Component_Library_Wireframe.svg' : '../02_Components/Component_Library_Light.svg'}" alt="Component library"/></a><div class="label"><b>${isWire ? 'Wireframe components' : 'Component library · light'}</b><span>SVG</span></div></article>
        ${isWire ? '' : `<article class="card"><a class="thumb" href="../02_Components/Component_Library_Dark.svg" target="_blank"><img loading="lazy" src="../02_Components/Component_Library_Dark.svg" alt="Dark component library"/></a><div class="label"><b>Component library · dark</b><span>SVG</span></div></article>`}
      </div>
    </section>
  </main>
  <footer>WaterTrack · Barangay San Isidro · ${isWire ? 'Wireframe V2' : 'Figma Design'} · generated from the current Expo Go app</footer>
</body>
</html>`;
}

function renderPluginCode(generated) {
  const lightScreens = generated.screens.map((screen) => ({
    name: screen.title,
    file: screen.file,
    svg: fs.readFileSync(path.join(FIGMA, screen.light), 'utf8'),
  }));
  const darkScreens = generated.screens.map((screen) => ({
    name: screen.title,
    file: screen.file,
    svg: fs.readFileSync(path.join(FIGMA, screen.dark), 'utf8'),
  }));
  const wireScreens = generated.screens.map((screen) => ({
    name: screen.title,
    file: screen.file,
    svg: fs.readFileSync(path.join(WIRE, screen.wire), 'utf8'),
  }));
  const components = [
    { name: 'Component library · light', svg: fs.readFileSync(path.join(FIGMA, '02_Components/Component_Library_Light.svg'), 'utf8') },
    { name: 'Component library · dark', svg: fs.readFileSync(path.join(FIGMA, '02_Components/Component_Library_Dark.svg'), 'utf8') },
    { name: 'Ionicons icon inventory', svg: fs.readFileSync(path.join(FIGMA, '05_Assets/Icons/Ionicons_Icon_Sheet.svg'), 'utf8') },
  ];
  const wireComponents = [{ name: 'Wireframe component library', svg: fs.readFileSync(path.join(WIRE, '03_Components/Component_Library_Wireframe.svg'), 'utf8') }];
  const flows = generated.flows.map((flow) => ({ name: flow.title, svg: fs.readFileSync(path.join(FIGMA, '04_Flows', `${flow.file}.svg`), 'utf8') }));
  const cover = fs.readFileSync(path.join(FIGMA, '07_Review/00_Cover.svg'), 'utf8');
  const data = { cover, lightScreens, darkScreens, wireScreens, components, wireComponents, flows };
  return `// WaterTrack Design Importer
// Generated from the current Expo Go app. Run in Figma desktop.
const DATA = ${JSON.stringify(data)};

const COLS = 4;
const GAP_X = 90;
const GAP_Y = 110;
const LABEL_OFFSET = 28;

async function label(text, x, y, color) {
  try {
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    const node = figma.createText();
    node.fontName = { family: 'Inter', style: 'Regular' };
    node.fontSize = 13;
    node.characters = text;
    node.fills = [{ type: 'SOLID', color }];
    node.x = x;
    node.y = y;
    return node;
  } catch (error) {
    return null;
  }
}

function makePage(name) {
  const page = figma.createPage();
  page.name = name;
  return page;
}

async function importGrid(page, items, heading, labelColor) {
  const title = await label(heading, 0, 0, labelColor);
  if (title) page.appendChild(title);
  let index = 0;
  for (const item of items) {
    const node = figma.createNodeFromSvg(item.svg);
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    node.x = col * (node.width + GAP_X);
    node.y = 70 + row * (node.height + GAP_Y);
    node.name = item.name;
    page.appendChild(node);
    const text = await label(item.name, node.x, node.y - LABEL_OFFSET, labelColor);
    if (text) page.appendChild(text);
    index += 1;
  }
}

async function main() {
  const darkText = { r: 0.06, g: 0.12, b: 0.18 };
  const lightText = { r: 0.93, g: 0.95, b: 0.98 };
  const coverPage = makePage('WaterTrack · Cover');
  const cover = figma.createNodeFromSvg(DATA.cover);
  cover.name = 'WaterTrack · Cover';
  coverPage.appendChild(cover);

  const lightPage = makePage('WaterTrack · Light Screens');
  await importGrid(lightPage, DATA.lightScreens, 'WaterTrack · Light screens · 390 × 844', darkText);

  const darkPage = makePage('WaterTrack · Dark Screens');
  await importGrid(darkPage, DATA.darkScreens, 'WaterTrack · Dark screens · 390 × 844', darkText);

  const wirePage = makePage('WaterTrack · Wireframes');
  await importGrid(wirePage, DATA.wireScreens, 'WaterTrack · Wireframe V2 · 390 × 844', darkText);

  const componentPage = makePage('WaterTrack · Components');
  let cy = 70;
  for (const item of DATA.components) {
    const node = figma.createNodeFromSvg(item.svg);
    node.name = item.name;
    node.x = 0;
    node.y = cy;
    componentPage.appendChild(node);
    cy += node.height + 70;
  }

  const wireComponentPage = makePage('WaterTrack · Wireframe Components');
  let wy = 70;
  for (const item of DATA.wireComponents) {
    const node = figma.createNodeFromSvg(item.svg);
    node.name = item.name;
    node.x = 0;
    node.y = wy;
    wireComponentPage.appendChild(node);
    wy += node.height + 70;
  }

  const flowPage = makePage('WaterTrack · Flows');
  let fy = 70;
  for (const item of DATA.flows) {
    const node = figma.createNodeFromSvg(item.svg);
    node.name = item.name;
    node.x = 0;
    node.y = fy;
    flowPage.appendChild(node);
    fy += node.height + 70;
  }

  figma.notify('WaterTrack design imported: ${SCREENS.length} light, ${SCREENS.length} dark, ${SCREENS.length} wireframes, components, and flows.');
  figma.closePlugin();
}

main().catch((error) => {
  figma.notify('WaterTrack import failed: ' + (error && error.message ? error.message : String(error)), { error: true, timeout: 10000 });
});
`;
}

generate();

console.log('Generated WaterTrack Figma design package.');
