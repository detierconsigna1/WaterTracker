/* ==========================================================================
   WaterTrack · wireframe core
   Icons, reusable wireframe components and the mobile/desktop shells.
   Exposed on window.WT for the per-role screen files.
   ========================================================================== */

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  droplet: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>',
  sync: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.5 9a7 7 0 0 1 11-2L20 12M17.5 15a7 7 0 0 1-11 2L4 12"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21h-3v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3v-3h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3h3v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v3h-.2a1.7 1.7 0 0 0-1.6 1Z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  station: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  health: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/>',
  water: '<path d="M4 15c2-2 4-2 6 0s4 2 6 0 2-1 4 0"/><path d="M4 9c2-2 4-2 6 0s4 2 6 0 2-1 4 0"/>',
  logout: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>',
  filter: '<path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  message: '<path d="M21 12a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z"/>',
  wifiOff: '<path d="M2 2l20 20"/><path d="M8.5 8.5A9 9 0 0 1 21 10"/><path d="M5 12a13 13 0 0 1 5-2.5"/><path d="M8.5 15.5a6 6 0 0 1 7 0"/><path d="M12 19h.01"/>',
  cloud: '<path d="M7 18a4 4 0 1 1 .8-7.9A5.5 5.5 0 0 1 18.5 12 3 3 0 0 1 18 18H7Z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  arrowLeft: '<path d="m15 18-6-6 6-6"/><path d="M9 12h12"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3Z"/>',
  arrowUp: '<path d="m6 15 6-6 6 6"/>',
  arrowDown: '<path d="m6 9 6 6 6-6"/>',
};

function ico(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function statusbar() {
  return `<div class="statusbar">
    <span>9:41</span>
    <span class="status-right">
      <span class="signal"><i></i><i></i><i></i><i></i></span>
      <span>5G</span>
      <span>100%</span>
    </span>
  </div>`;
}

function appbar(title, sub = 'Barangay San Isidro', opts = {}) {
  const bell = opts.bell === false ? '' : `<button class="icon-btn" aria-label="Notifications">${ico('bell')}${opts.bell ? `<span class="dot-badge">${opts.bell}</span>` : ''}</button>`;
  const left = opts.back
    ? `<button class="icon-btn" aria-label="Back">${ico('arrowLeft')}</button>`
    : `<div class="brand-mark">W</div>`;
  return `<div class="appbar">
    ${left}
    <div class="grow">
      <div class="appbar-title">${title}</div>
      <div class="appbar-sub">${sub}</div>
    </div>
    ${bell}
    <div class="avatar">${opts.initials || 'JD'}</div>
  </div>`;
}

function bottomnav(active = 'home', role = 'resident') {
  const resident = [
    ['home', 'Home', 'home'],
    ['pulse', 'Pulse', 'droplet'],
    ['report', 'Report', 'plus'],
    ['alerts', 'Alerts', 'bell'],
    ['profile', 'Profile', 'user'],
  ];
  const bhw = [
    ['home', 'Home', 'home'],
    ['tasks', 'Tasks', 'list'],
    ['scan', 'Scan', 'qr'],
    ['alerts', 'Alerts', 'bell'],
    ['profile', 'Profile', 'user'],
  ];
  const items = role === 'bhw' ? bhw : resident;
  return `<nav class="bottomnav" aria-label="Primary">
    ${items.map(([id, label, icon]) => `<button class="nav-item ${active === id ? 'is-active' : ''}">${ico(icon)}<span>${label}</span></button>`).join('')}
  </nav>`;
}

function mobileShell({ title = 'WaterTrack', sub = 'Barangay San Isidro', active = 'home', role = 'resident', bell = 3, initials = 'JD', back = false, body, footer = true }) {
  return `<div class="screen">
    ${statusbar()}
    ${appbar(title, sub, { bell, initials, back })}
    <div class="content">${body}</div>
    ${footer ? bottomnav(active, role) : ''}
  </div>`;
}

function authShell(body) {
  return `<div class="screen auth-screen">
    ${statusbar()}
    <div class="auth-body">${body}</div>
    <div class="auth-foot tiny muted">WaterTrack · Barangay San Isidro</div>
  </div>`;
}

const ADMIN_NAV = [
  ['Overview', 'home'],
  ['Notifications', 'bell'],
  ['Map', 'map'],
  ['Incidents', 'alert'],
  ['Sources', 'droplet'],
  ['Stations', 'station'],
  ['Outages', 'cloud'],
  ['Sanitation', 'water'],
  ['Health', 'health'],
  ['Reports', 'download'],
  ['Users', 'user'],
  ['Settings', 'settings'],
];

function desktopShell({ active = 'Overview', title, subtitle = 'Barangay San Isidro · Monday, 26 October 2026', actions = '', body }) {
  const nav = ADMIN_NAV.map(([label, icon]) => {
    const isActive = label === active;
    const badge = label === 'Notifications' ? '<span class="side-badge">4</span>' : '';
    return `<button class="side-item ${isActive ? 'is-active' : ''}">${ico(icon)}<span>${label}</span>${badge}</button>`;
  }).join('');
  return `<div class="screen">
    <div class="desktop-shell">
      <aside class="sidebar">
        <div class="side-brand">
          <div class="brand-mark">W</div>
          <div><b>WaterTrack</b><span>Barangay console</span></div>
        </div>
        <div class="side-label">Operations</div>
        ${nav}
        <div class="side-user">
          <div class="avatar">MS</div>
          <div><b>Maria Santos</b><br/><span>Barangay Admin</span></div>
        </div>
      </aside>
      <div class="main">
        <div class="topbar">
          <div>
            <h2>${title}</h2>
            <p>${subtitle}</p>
          </div>
          <div class="topbar-actions">${actions}<button class="icon-btn">${ico('bell')}<span class="dot-badge">4</span></button><div class="avatar">MS</div></div>
        </div>
        ${body}
      </div>
    </div>
  </div>`;
}

/* ---------- Reusable wireframe pieces ------------------------------------ */

const stat = (label, value, note = '') => `<div class="card stat">
  <div class="tiny muted">${label}</div>
  <div class="stat-value">${value}</div>
  <div class="stat-note">${note}</div>
</div>`;

const statGrid = (items, cols = 2) => `<div class="grid${cols}">${items.map((i) => stat(i[0], i[1], i[2])).join('')}</div>`;

function field(label, placeholder, opts = {}) {
  return `<div class="field">
    <div class="label">${label}</div>
    <div class="input ${opts.area ? 'area' : ''} ${opts.error ? 'error' : ''}">
      ${opts.icon ? ico(opts.icon) : ''}
      <span class="placeholder">${placeholder}</span>
      ${opts.select ? `<span class="grow"></span><span class="chev">${ico('chevronDown')}</span>` : ''}
    </div>
    ${opts.error ? `<div class="tiny error-text">${opts.error}</div>` : ''}
  </div>`;
}

function button(label, variant = '', opts = {}) {
  return `<button class="btn ${variant} ${opts.block ? 'block' : ''} ${opts.small ? 'small' : ''}">${opts.icon ? ico(opts.icon) : ''}${label}</button>`;
}

const badge = (label, tone = '') => `<span class="badge ${tone}">${label}</span>`;
const chip = (label, active = false) => `<span class="chip ${active ? 'is-active' : ''}">${label}</span>`;

function tabs(items, active = 0) {
  return `<div class="tabs">${items.map((item, index) => {
    const label = typeof item === 'string' ? item : item.label;
    const count = typeof item === 'string' ? '' : (item.count ? `<span class="count">${item.count}</span>` : '');
    return `<div class="tab ${index === active ? 'is-active' : ''}">${label}${count}</div>`;
  }).join('')}</div>`;
}

function segmented(items, active = 0) {
  return `<div class="segmented">${items.map((item, index) => `<div class="seg ${index === active ? 'is-active' : ''}">${item}</div>`).join('')}</div>`;
}

function listRow(iconName, title, meta, right = '') {
  return `<div class="list-row">
    <div class="list-icon">${ico(iconName)}</div>
    <div class="list-main"><div class="list-title">${title}</div><div class="list-meta">${meta}</div></div>
    ${right ? `<div class="tiny">${right}</div>` : ''}
  </div>`;
}

function mapBox(height = '140px', pins = []) {
  const pinHtml = pins.map(([x, y, tone = '', label = '']) => `<span class="pin ${tone}" style="left:${x}%;top:${y}%" title="${label}"></span>`).join('');
  return `<div class="map" style="height:${height}">
    <span class="road h"></span><span class="road v"></span>
    ${pinHtml}
    <div class="map-tools">
      <span class="map-tool">${ico('plus')}</span>
      <span class="map-tool">${ico('minus')}</span>
    </div>
    <div class="map-label">Barangay San Isidro · OSM</div>
  </div>`;
}

function chartBars(values, tones = []) {
  const max = Math.max(...values, 1);
  return `<div class="chart">${values.map((value, index) => {
    const tone = tones[index] || (index === values.length - 1 ? 'is-active' : '');
    return `<span class="bar ${tone}" style="height:${Math.max(8, Math.round((value / max) * 100))}%"></span>`;
  }).join('')}</div>`;
}

const progress = (value, tone = '') => `<div class="progress ${tone}"><i style="width:${value}%"></i></div>`;

function scoreRing(value, tone = '') {
  const color = tone === 'danger' ? 'var(--danger)' : tone === 'caution' ? '#d99a1c' : 'var(--safe)';
  return `<div class="score-ring ${tone}" style="background:conic-gradient(${color} 0 ${value}%, var(--soft-2) ${value}% 100%)"><div class="score-inner">${value}</div></div>`;
}

function checkRow(label, checked = false) {
  return `<label class="check-row"><span class="checkbox ${checked ? 'checked' : ''}"></span><span>${label}</span></label>`;
}

function photoGrid(count = 2) {
  return `<div class="photo-grid">
    ${Array.from({ length: count }).map(() => '<div class="photo-thumb"><span class="remove">×</span></div>').join('')}
    <div class="photo-add">${ico('camera')}<span>Add photo</span></div>
  </div>`;
}

function checklist(items) {
  return `<div class="checklist">${items.map(([label, sub, status]) => `<div class="check-item">
    <div><div class="check-label">${label}</div><div class="check-sub">${sub}</div></div>
    <div class="check-actions">
      <span class="check-pill ${status === 'pass' ? 'is-pass' : ''}">Pass</span>
      <span class="check-pill ${status === 'fail' ? 'is-fail' : ''}">Fail</span>
      <span class="check-pill">N/A</span>
    </div>
  </div>`).join('')}</div>`;
}

function timeline(items) {
  return `<div class="timeline">${items.map(([title, meta, done]) => `<div class="timeline-item ${done ? 'is-done' : ''}">
    <span class="timeline-dot"></span>
    <div class="timeline-body"><div class="timeline-title">${title}</div><div class="timeline-meta">${meta}</div></div>
  </div>`).join('')}</div>`;
}

function stepper(items, current = 0) {
  return `<div class="stepper">${items.map((label, index) => `<div class="step ${index < current ? 'is-done' : index === current ? 'is-current' : ''}">
    <span class="dot">${index < current ? '✓' : index + 1}</span><span>${label}</span>
  </div>`).join('')}</div>`;
}

const empty = (iconName, title, body) => `<div class="empty">${ico(iconName)}<b>${title}</b><span>${body}</span></div>`;

const smsCard = (text = 'No data? Text the barangay hotline.') => `<div class="sms-card">${ico('message')}<div>${text} <b>0917 000 0000</b><br/><span class="link">Open SMS composer →</span></div></div>`;

const infoNote = (text) => `<div class="info-note">${text}</div>`;
const warnNote = (text) => `<div class="warn-note">${text}</div>`;
const dangerNote = (text) => `<div class="danger-note">${text}</div>`;

const pulseOption = (iconName, title, sub, selected = false) => `<div class="pulse-option ${selected ? 'is-selected' : ''}">${ico(iconName)}<b>${title}</b><span>${sub}</span></div>`;
const quickAction = (iconName, title, sub) => `<div class="quick-action">${ico(iconName)}<b>${title}</b><span>${sub}</span></div>`;
const miniFeature = (iconName, title, sub) => `<div class="card soft" style="padding:8px;text-align:center">${ico(iconName)}<div class="tiny strong">${title}</div><div class="micro muted">${sub}</div></div>`;

const sourceCard = (name, type, status, meta, tone = 'safe') => `<div class="card">
  <div class="card-head"><div><div class="card-title">${name}</div><div class="card-sub">${type}</div></div>${badge(status, tone)}</div>
  <div class="row between mt8"><span class="tiny muted">${meta}</span><span class="link tiny">Open →</span></div>
</div>`;

const incidentCard = (title, meta, status, tone = 'info') => `<div class="card">
  <div class="card-head"><div><div class="card-title">${title}</div><div class="card-sub">${meta}</div></div>${badge(status, tone)}</div>
  <div class="row between mt8"><span class="tiny muted">${'WT-2026-000123'}</span><span class="link tiny">View timeline →</span></div>
</div>`;

const advisoryCard = (title, body, meta, tone = 'caution') => `<div class="card ${tone === 'danger' ? 'danger' : tone === 'safe' ? 'safe' : 'caution'}">
  <div class="card-head"><div class="card-title">${title}</div>${badge(tone === 'danger' ? 'Emergency' : tone === 'safe' ? 'Safe' : 'Advisory', tone)}</div>
  <div class="tiny muted mt4">${body}</div>
  <div class="row between mt8"><span class="micro muted">${meta}</span><span class="link micro">Read →</span></div>
</div>`;

window.WT = {
  screens: [],
  roles: [
    { id: 'public', label: 'Public & authentication', desc: 'First-run, login, registration, OTP and staff approval.' },
    { id: 'resident', label: 'Resident', desc: '16 core screens: water pulse, reports, sources, stations, outages, sanitation, health, advisories and profile.' },
    { id: 'bhw', label: 'BHW / Inspector', desc: 'Field dashboard, tasks, QR scanning, test logs, inspections and sanitation surveys.' },
    { id: 'admin', label: 'Barangay Admin', desc: 'Desktop-first console for triage, sources, stations, outages, sanitation, health, users, reports and settings.' },
    { id: 'shared', label: 'Shared & system states', desc: 'Notification center and offline/sync states used by all roles.' },
  ],
  ico, statusbar, appbar, bottomnav, mobileShell, authShell, desktopShell,
  stat, statGrid, field, button, badge, chip, tabs, segmented, listRow, mapBox,
  chartBars, progress, scoreRing, checkRow, photoGrid, checklist, timeline,
  stepper, empty, smsCard, infoNote, warnNote, dangerNote, pulseOption,
  quickAction, miniFeature, sourceCard, incidentCard, advisoryCard,
};
