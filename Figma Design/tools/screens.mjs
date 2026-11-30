const INCIDENT_ROWS = [
  {
    title: 'Cloudy water from the communal faucet',
    subtitle: 'WT-2026-001001 · Purok 1 — Mabini · Dirty water',
    badge: 'Assigned',
    badgeTone: 'caution',
    body: 'The water near Mabini Street is cloudy and has a slight smell.',
    meta: 'Ana Reyes · 3h ago',
    icon: 'alert-circle-outline',
  },
  {
    title: 'No water in Rizal since morning',
    subtitle: 'WT-2026-001002 · Purok 2 — Rizal · No water',
    badge: 'In progress',
    badgeTone: 'caution',
    body: 'Households have had no water since 6 AM. The main line may be affected.',
    meta: 'Ben Cruz · 6h ago',
    icon: 'water-outline',
  },
  {
    title: 'Broken pipe near the elementary school',
    subtitle: 'WT-2026-001003 · Purok 3 — Bonifacio · Broken pipe',
    badge: 'In progress',
    badgeTone: 'danger',
    body: 'A pipe is leaking beside the school gate. The line is being isolated.',
    meta: 'Cita Lim · 1h ago',
    icon: 'construct-outline',
  },
  {
    title: 'Clogged drainage on Del Pilar',
    subtitle: 'WT-2026-001004 · Purok 4 — Del Pilar · Drainage',
    badge: 'Submitted',
    badgeTone: 'neutral',
    body: 'Water is pooling on the road near the upper ridge.',
    meta: 'Unassigned · 2h ago',
    icon: 'water-outline',
  },
];

const SOURCE_ROWS = [
  {
    title: 'Mabini Deep Well',
    subtitle: 'WS-P1-01 · DEEP WELL · PUROK 1',
    badge: 'Safe',
    badgeTone: 'safe',
    body: 'Chlorine residual is within range.',
    meta: 'Tested 2h ago · Barangay San Isidro',
    icon: 'water-outline',
  },
  {
    title: 'Mabini Communal Faucet',
    subtitle: 'WS-P1-02 · COMMUNAL FAUCET · PUROK 1',
    badge: 'Caution',
    badgeTone: 'caution',
    body: 'Slightly cloudy after heavy rain.',
    meta: 'Tested 3h ago · Barangay San Isidro',
    icon: 'water-outline',
  },
  {
    title: 'Rizal Spring',
    subtitle: 'WS-P2-01 · SPRING · PUROK 2',
    badge: 'Unsafe',
    badgeTone: 'danger',
    body: 'Boil-water advisory is active.',
    meta: 'Tested 4h ago · Rizal Spring Association',
    icon: 'warning-outline',
  },
  {
    title: 'Rizal Deep Well',
    subtitle: 'WS-P2-02 · DEEP WELL · PUROK 2',
    badge: 'Safe',
    badgeTone: 'safe',
    body: 'Latest bacteriological test is negative.',
    meta: 'Tested 5h ago · Barangay San Isidro',
    icon: 'water-outline',
  },
];

const NOTIFICATION_ROWS = [
  {
    title: 'Your report was assigned',
    subtitle: 'INCIDENT UPDATE · 12 MIN AGO',
    body: 'WT-2026-001001 is now assigned to BHW Ana Reyes.',
    badge: 'New',
    badgeTone: 'water',
    icon: 'alert-circle-outline',
  },
  {
    title: 'Boil water before drinking',
    subtitle: 'ADVISORY · 6H AGO',
    body: 'Purok 2 is under a boil-water advisory until further notice.',
    badge: 'Critical',
    badgeTone: 'danger',
    icon: 'megaphone-outline',
  },
  {
    title: 'Pump repair in Bonifacio',
    subtitle: 'OUTAGE · 2H AGO',
    body: 'Low pressure or no water is expected until 4:00 PM.',
    badge: 'Ongoing',
    badgeTone: 'caution',
    icon: 'water-outline',
  },
  {
    title: 'Rizal Spring test result',
    subtitle: 'TEST RESULT · 4H AGO',
    body: 'The latest sample did not pass the bacteriological check.',
    badge: 'Unsafe',
    badgeTone: 'danger',
    icon: 'flask-outline',
  },
  {
    title: 'Sanitation survey reminder',
    subtitle: 'REMINDER · 1D AGO',
    body: 'Purok 1 has 12 households left for this month’s survey.',
    icon: 'home-outline',
  },
];

const STATION_ROWS = [
  {
    title: 'ClearDrop Refilling',
    subtitle: 'PUROK 1 · ₱18 / 5 GAL',
    badge: 'Compliant',
    badgeTone: 'safe',
    body: 'Clean storage area. Latest water test passed.',
    meta: 'Inspected 4d ago · ClearDrop Water Services',
    icon: 'storefront-outline',
  },
  {
    title: 'AquaSafe Station',
    subtitle: 'PUROK 2 · ₱20 / 5 GAL',
    badge: 'For improvement',
    badgeTone: 'caution',
    body: 'Permit renewal is pending. Improve storage labeling.',
    meta: 'Inspected 9d ago · AquaSafe Trading',
    icon: 'storefront-outline',
  },
  {
    title: 'Bonifacio Water Hub',
    subtitle: 'PUROK 3 · ₱16 / 5 GAL',
    badge: 'Compliant',
    badgeTone: 'safe',
    body: 'All checklist items passed.',
    meta: 'Inspected 2d ago · Bonifacio Water Hub',
    icon: 'storefront-outline',
  },
  {
    title: 'Malinis Refill Express',
    subtitle: 'PUROK 5 · ₱15 / 5 GAL',
    badge: 'Non-compliant',
    badgeTone: 'danger',
    body: 'Permit expired. Do not use until renewed.',
    meta: 'Inspected 16d ago · Malinis Refill Express',
    icon: 'warning-outline',
  },
];

function notificationList(r, limit = 4) {
  r.list(NOTIFICATION_ROWS.slice(0, limit), { h: 96 });
}

function incidentList(r, limit = 4) {
  r.list(INCIDENT_ROWS.slice(0, limit), { h: 108 });
}

function managementCard(r, report) {
  const { title, ticket, category, status, statusTone = 'caution', submitted, body, landmark, request = null, menu = true } = report;
  const height = request ? 250 : 200;
  const badgeWidth = (label) => Math.max(42, label.length * 6.2 + 16);
  r.card(height, (x, y, w) => {
    if (menu) {
      r.add(r.rect(x + w - 42, y + 10, 28, 28, 9, r.c.lineSoft));
      r.add(r.icon('ellipsis-horizontal', x + w - 28, y + 24, 17, r.c.ink));
    }
    r.add(r.text(title, x + 14, y + 25, { size: 13, weight: 700, fill: r.c.ink, maxChars: 38, maxLines: 1 }));
    r.add(r.text(ticket, x + 14, y + 42, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));

    const statusWidth = badgeWidth(status.toUpperCase());
    r.add(r.badge(status, x + 14, y + 52, statusTone));
    r.add(r.badge(category, x + 20 + statusWidth, y + 52, 'water'));
    r.add(r.text(`Submitted ${submitted}`, x + w - 14, y + 67, { size: 10, weight: 700, fill: r.c.muted, anchor: 'end' }));

    r.add(r.text(body, x + 14, y + 90, { size: 12, fill: r.c.muted, maxChars: 46, maxLines: 2, lh: 16 }));

    r.add(r.rect(x + 14, y + 112, w - 28, 44, 10, r.c.waterTint, r.c.line));
    r.add(r.icon('image-outline', x + 34, y + 134, 18, r.c.water));
    r.add(r.text('Photo attached', x + 48, y + 138, { size: 11, weight: 700, fill: r.c.muted }));

    r.add(r.rect(x + 14, y + 162, w - 28, 30, 9, r.c.waterTint));
    r.add(r.icon('location-outline', x + 28, y + 177, 16, r.c.water));
    r.add(r.text(landmark, x + 42, y + 181, { size: 11, fill: r.c.muted, maxChars: 40, maxLines: 1 }));

    if (request) {
      r.add(r.rect(x + 14, y + 196, w - 28, 46, 10, r.c.cautionSoft));
      r.add(r.icon('time-outline', x + 30, y + 219, 17, r.c.caution));
      r.add(r.text('Cancellation requested', x + 46, y + 214, { size: 10, weight: 700, fill: r.c.caution }));
      r.add(r.text(`Reason: ${request}`, x + 46, y + 230, { size: 10, fill: r.c.muted, maxChars: 44, maxLines: 1 }));
    }
  });
}

function sourceList(r, limit = 4) {
  r.list(SOURCE_ROWS.slice(0, limit), { h: 96 });
}

function stationList(r, limit = 4) {
  r.list(STATION_ROWS.slice(0, limit), { h: 100 });
}

function checklistCard(r, title, items, options = {}) {
  const { height = 34 + items.length * 42, note = null } = options;
  r.card(height, (x, y, w) => {
    r.add(r.text(title, x + 14, y + 23, { size: 12, weight: 700, fill: r.c.ink }));
    items.forEach((item, index) => {
      const iy = y + 38 + index * 38;
      const ok = item.ok ?? true;
      r.add(r.rect(x + 14, iy, 24, 24, 7, ok ? r.c.safeSoft : r.c.dangerSoft));
      r.add(r.icon(ok ? 'checkmark' : 'close', x + 26, iy + 12, 14, ok ? r.c.safe : r.c.danger));
      r.add(r.text(item.label, x + 48, iy + 17, { size: 12, fill: r.c.ink, maxChars: 34 }));
      r.add(r.text(ok ? 'Passed' : 'Needs action', x + w - 14, iy + 17, { size: 10, weight: 700, fill: ok ? r.c.safe : r.c.danger, anchor: 'end', letterSpacing: 0.3 }));
    });
    if (note) r.add(r.text(note, x + 14, y + height - 12, { size: 11, fill: r.c.muted, maxChars: 42 }));
  });
}

function settingSwitch(r, x, y, w, label, note, active = true) {
  r.add(r.text(label, x + 14, y + 22, { size: 12, weight: 700, fill: r.c.ink }));
  if (note) r.add(r.text(note, x + 14, y + 39, { size: 11, fill: r.c.muted, maxChars: 30 }));
  r.add(r.rect(x + w - 62, y + 16, 44, 26, 999, active ? r.c.water : r.c.lineSoft));
  r.add(`<circle cx="${x + w - 62 + (active ? 31 : 13)}" cy="${y + 29}" r="10" fill="${active ? r.c.white : r.c.muted}"/>`);
}

function photoField(r, x, y, w, label = 'Photo evidence', note = 'Optional · camera or gallery') {
  r.add(r.text(label, x, y + 10, { size: 12, weight: 700, fill: r.c.ink }));
  r.add(r.rect(x, y + 18, w, 92, 12, r.c.waterTint, r.c.line));
  r.add(r.rect(x + w / 2 - 20, y + 40, 40, 40, 12, r.c.waterSoft));
  r.add(r.icon('camera-outline', x + w / 2, y + 60, 20, r.c.water));
  r.add(r.text('Add a photo', x + w / 2, y + 94, { size: 11, weight: 700, fill: r.c.muted, anchor: 'middle' }));
  r.add(r.text(note, x + w / 2, y + 108, { size: 9, weight: 700, fill: r.c.faint, anchor: 'middle', letterSpacing: 0.3 }));
}

function sectionRow(r, label, value, options = {}) {
  r.add(r.text(label, r.x + 16, r.y + 10, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
  r.add(r.text(value, r.x + r.w - 16, r.y + 10, { size: 13, weight: 700, fill: options.danger ? r.c.danger : options.safe ? r.c.safe : r.c.ink, anchor: 'end' }));
  r.gap(24);
}

const authFooter = 'Demo mode · data stays on this device';

const BILLING_NOTIFICATION_ROWS = [
  {
    title: 'Your water bill is ready',
    subtitle: 'BILL · 4H AGO',
    body: 'Due Nov 30 · pay in My Bills.',
    badge: 'Unpaid',
    badgeTone: 'caution',
    icon: 'wallet-outline',
  },
  {
    title: 'Payment confirmed (demo)',
    subtitle: 'PAYMENT · 1D AGO',
    body: 'Verified · receipt RCPT-202610-00048.',
    badge: 'Verified',
    badgeTone: 'safe',
    icon: 'receipt-outline',
  },
  {
    title: 'Your report was assigned',
    subtitle: 'INCIDENT UPDATE · 12 MIN AGO',
    body: 'WT-2026-001001 · assigned to Ana Reyes.',
    badge: 'New',
    badgeTone: 'water',
    icon: 'alert-circle-outline',
  },
  {
    title: 'Boil water before drinking',
    subtitle: 'ADVISORY · 6H AGO',
    body: 'Boil-water advisory until further notice.',
    badge: 'Critical',
    badgeTone: 'danger',
    icon: 'megaphone-outline',
  },
  {
    title: 'Pump repair in Bonifacio',
    subtitle: 'OUTAGE · 2H AGO',
    body: 'Low pressure until 4:00 PM today.',
    badge: 'Ongoing',
    badgeTone: 'caution',
    icon: 'water-outline',
  },
];

const PAYMENT_ROWS = [
  {
    icon: 'checkmark-circle-outline',
    title: 'TXN-202610-000103',
    subtitle: 'BILL-202610-0001 · GCash',
    meta: 'Oct 8 · ₱537.50',
    badge: 'Completed',
    badgeTone: 'safe',
  },
  {
    icon: 'checkmark-circle-outline',
    title: 'TXN-202609-000091',
    subtitle: 'BILL-202609-0001 · Maya',
    meta: 'Sep 9 · ₱557.50',
    badge: 'Completed',
    badgeTone: 'safe',
  },
  {
    icon: 'close-circle-outline',
    title: 'TXN-202611-000109',
    subtitle: 'BILL-202611-0001 · GCash',
    meta: 'Nov 21 · ₱535.00',
    badge: 'Failed',
    badgeTone: 'danger',
  },
];

function quickRow(r, items) {
  const gap = 7;
  const tileW = (r.w - gap * (items.length - 1)) / items.length;
  const tileH = 84;
  items.forEach((item, index) => {
    const x = r.x + index * (tileW + gap);
    const y = r.y;
    r.add(r.rect(x, y, tileW, tileH, 13, r.c.paper, r.c.line));
    r.add(r.rect(x + (tileW - 34) / 2, y + 12, 34, 34, 10, r.c.waterSoft));
    r.add(r.icon(item.icon, x + tileW / 2, y + 29, 18, r.c.water));
    r.add(r.text(item.label, x + tileW / 2, y + 61, { size: 10, weight: 700, fill: r.c.ink, anchor: 'middle', maxChars: 12, maxLines: 2, lh: 13 }));
  });
  r.y += tileH + 16;
}

function miniSection(r, title, action = null) {
  r.add(r.text(title, r.x, r.y + 14, { size: 15, weight: 700, fill: r.c.ink }));
  if (action) r.add(r.text(action, r.x + r.w, r.y + 14, { size: 11, weight: 700, fill: r.c.water, anchor: 'end' }));
  r.y += 34;
}

function homeWelcome(r, { name = 'Juan dela Cruz', purok = 'Purok 1 — Mabini', barangay = 'Barangay San Isidro' } = {}) {
  r.card(56, (x, y, w) => {
    r.add(r.rect(x + 12, y + 10, 36, 36, 11, r.c.waterSoft));
    r.add(r.icon('person-outline', x + 30, y + 28, 18, r.c.water));
    r.add(r.caption('Welcome back', x + 58, y + 17, r.c.water));
    r.add(r.text(name, x + 58, y + 34, { size: 15, weight: 700, fill: r.c.ink, maxChars: 26 }));
    r.add(r.text(`${purok} · ${barangay}`, x + 58, y + 49, { size: 10, fill: r.c.muted, maxChars: 36 }));
  });
}

function exploreGroup(r, group) {
  const { title, count, rows, action = 'View all' } = group;
  r.add(r.text(title, r.x, r.y + 14, { size: 15, weight: 700, fill: r.c.ink }));
  r.add(r.text(`${count} ${count === 1 ? 'match' : 'matches'}`, r.x, r.y + 30, { size: 11, fill: r.c.muted }));
  if (action) r.add(r.text(action, r.x + r.w, r.y + 14, { size: 11, weight: 700, fill: r.c.water, anchor: 'end' }));
  r.y += 40;
  const rowH = 72;
  r.add(r.rect(r.x, r.y, r.w, rows.length * rowH, 16, r.c.card, r.c.line));
  rows.forEach((row, index) => {
    const y = r.y + index * rowH;
    if (index > 0) r.add(`<line x1="${r.x + 56}" y1="${y}" x2="${r.x + r.w - 12}" y2="${y}" stroke="${r.c.lineSoft}"/>`);
    r.add(r.rect(r.x + 12, y + 12, 34, 34, 10, r.c.waterSoft));
    r.add(r.icon(row.icon, r.x + 29, y + 29, 17, r.c.water));
    const badgeWidth = Math.max(42, row.badge.length * 6.2 + 16);
    r.add(r.badge(row.badge, r.x + r.w - 12 - badgeWidth, y + 10, row.tone ?? 'neutral'));
    r.add(r.text(row.title, r.x + 56, y + 23, { size: 12, weight: 700, fill: r.c.ink, maxChars: 30, maxLines: 1 }));
    r.add(r.text(row.subtitle, r.x + 56, y + 40, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.2, maxChars: 42, maxLines: 1 }));
    r.add(r.text(row.meta, r.x + 56, y + 57, { size: 9, fill: r.c.faint, maxChars: 38, maxLines: 1 }));
    r.add(r.icon('chevron-forward', r.x + r.w - 18, y + rowH - 17, 15, r.c.faint));
  });
  r.y += rows.length * rowH + 12;
}

function stepBar(r, label, current, total) {
  r.add(r.caption(label, r.x, r.y + 10, r.c.muted));
  const gap = 6;
  const barW = (r.w - gap * (total - 1)) / total;
  for (let index = 0; index < total; index += 1) {
    r.add(r.rect(r.x + index * (barW + gap), r.y + 18, barW, 4, 999, index < current ? r.c.water : r.c.lineSoft));
  }
  r.y += 32;
}

function billSummaryCard(r) {
  r.card(150, (x, y, w) => {
    r.add(r.caption('Current water bill', x + 16, y + 22, r.c.water));
    r.add(r.badge('Unpaid', x + w - 82, y + 12, 'caution'));
    r.add(r.text('₱535.00', x + 16, y + 58, { size: 32, weight: 800, fill: r.c.ink, letterSpacing: -0.8 }));
    r.add(r.text('BILL-202611-0001 · Due Nov 30, 2026', x + 16, y + 80, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.2 }));
    r.add(r.button(x + 16, y + 94, 138, 'PAY BILL', { h: 40, size: 13, icon: 'card-outline' }));
    r.add(r.text('Demo · no real charge', x + 166, y + 109, { size: 10, weight: 700, fill: r.c.faint, letterSpacing: 0.2, maxChars: 24 }));
    r.add(r.text('Nov 1–30 · 22 m³ consumed', x + 166, y + 127, { size: 10, fill: r.c.faint, maxChars: 24 }));
  });
}

function accountSummaryCard(r) {
  r.card(84, (x, y, w) => {
    r.add(r.caption('Water account', x + 16, y + 22, r.c.muted));
    r.add(r.text('WT-P1-0001', x + 16, y + 46, { size: 16, weight: 800, fill: r.c.ink, mono: true }));
    r.add(r.badge('Active', x + w - 78, y + 12, 'safe'));
    r.add(r.icon('speedometer-outline', x + 23, y + 66, 15, r.c.muted));
    r.add(r.text('MTR-P1-4100 · Purok 1 — Mabini', x + 38, y + 70, { size: 11, fill: r.c.muted, maxChars: 36 }));
  });
}

function serviceStatusCard(r) {
  r.card(88, (x, y, w) => {
    r.add(r.caption('Service status', x + 16, y + 22, r.c.muted));
    r.add(r.badge('Normal', x + w - 80, y + 12, 'safe'));
    r.add(r.rect(x + 16, y + 34, 34, 34, 10, r.c.safeSoft));
    r.add(r.icon('checkmark-circle-outline', x + 33, y + 51, 18, r.c.safe));
    r.add(r.text('Normal operation', x + 60, y + 48, { size: 13, weight: 700, fill: r.c.ink }));
    r.add(r.text('Purok 1 · normal pressure', x + 60, y + 65, { size: 10, fill: r.c.muted, maxChars: 42 }));
    r.add(r.text('Next: line flushing Nov 28, 8–11 AM', x + 16, y + 84, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.2 }));
  });
}

function consumptionSnapshot(r) {
  r.card(106, (x, y, w) => {
    r.add(r.text('Water consumption', x + 16, y + 24, { size: 13, weight: 700, fill: r.c.ink }));
    r.add(r.badge('Demo data', x + w - 92, y + 12, 'neutral'));
    const stats = [
      ['21 m³', 'PREVIOUS'],
      ['22 m³', 'CURRENT'],
      ['136 m³', '6-MONTH'],
    ];
    stats.forEach(([value, label], index) => {
      const cx = x + 16 + index * ((w - 32) / 3);
      r.add(r.text(value, cx, y + 58, { size: 19, weight: 800, fill: r.c.ink }));
      r.add(r.text(label, cx, y + 77, { size: 9, weight: 700, fill: r.c.muted, letterSpacing: 0.4 }));
    });
    r.add(r.text('Sample readings for this demo account', x + 16, y + 97, { size: 9, fill: r.c.faint }));
  });
}

function chargeBreakdownCard(r) {
  const rows = [
    ['Water usage · 22 m³ × ₱22.50', '₱495.00'],
    ['Service fee', '₱15.00'],
    ['Environmental fee', '₱25.00'],
  ];
  r.card(166, (x, y, w) => {
    r.add(r.caption('Charges · Nov 1–30, 2026', x + 16, y + 22, r.c.muted));
    rows.forEach(([label, value], index) => {
      const ry = y + 40 + index * 30;
      r.add(r.text(label, x + 16, ry + 12, { size: 12, fill: r.c.muted, maxChars: 32 }));
      r.add(r.text(value, x + w - 16, ry + 12, { size: 12, weight: 700, fill: r.c.ink, anchor: 'end' }));
    });
    r.add(`<line x1="${x + 16}" y1="${y + 137}" x2="${x + w - 16}" y2="${y + 137}" stroke="${r.c.line}"/>`);
    r.add(r.text('Total amount due', x + 16, y + 154, { size: 12, weight: 700, fill: r.c.ink }));
    r.add(r.text('₱535.00', x + w - 16, y + 154, { size: 15, weight: 800, fill: r.c.waterDark, anchor: 'end' }));
  });
}

function paymentHistory(r, limit = 3, selected = 'All') {
  r.chips(['All', 'Completed', 'Pending', 'Failed'], selected);
  PAYMENT_ROWS.slice(0, limit).forEach((row) => {
    const h = 78;
    const x = r.x;
    const y = r.y;
    const w = r.w;
    r.add(r.rect(x, y, w, h, 14, r.c.card, r.c.line));
    r.add(r.rect(x + 12, y + 14, 34, 34, 10, row.badgeTone === 'danger' ? r.c.dangerSoft : r.c.safeSoft));
    r.add(r.icon(row.icon, x + 29, y + 31, 18, row.badgeTone === 'danger' ? r.c.danger : r.c.safe));
    r.add(r.text(row.title, x + 56, y + 26, { size: 11, weight: 700, fill: r.c.ink, mono: true, maxChars: 24 }));
    r.add(r.text(row.subtitle, x + 56, y + 42, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.2, maxChars: 28 }));
    r.add(r.text(row.meta, x + 56, y + 60, { size: 10, fill: r.c.muted, maxChars: 24 }));
    const badgeWidth = Math.max(42, row.badge.length * 6.2 + 16);
    r.add(r.badge(row.badge, x + w - 12 - badgeWidth, y + 14, row.badgeTone));
    r.add(r.icon('chevron-forward', x + w - 18, y + 54, 16, r.c.faint));
    r.y += h + 9;
  });
  r.y += 7;
}

function methodRow(r, { icon, name, note, selected }) {
  r.add(r.rect(r.x, r.y, r.w, 52, 13, selected ? r.c.waterSoft : r.c.paper, selected ? r.c.water : r.c.line));
  r.add(r.rect(r.x + 10, r.y + 9, 34, 34, 10, selected ? r.c.water : r.c.lineSoft));
  r.add(r.icon(icon, r.x + 27, r.y + 26, 18, selected ? r.c.white : r.c.muted));
  r.add(r.text(name, r.x + 54, r.y + 23, { size: 12, weight: 700, fill: r.c.ink }));
  r.add(r.text(note, r.x + 54, r.y + 39, { size: 10, fill: r.c.muted, maxChars: 30 }));
  r.add(`<circle cx="${r.x + r.w - 26}" cy="${r.y + 26}" r="9" fill="${selected ? r.c.water : 'transparent'}" stroke="${selected ? r.c.water : r.c.line}" stroke-width="2"/>`);
  if (selected) r.add(`<circle cx="${r.x + r.w - 26}" cy="${r.y + 26}" r="3.5" fill="${r.c.white}"/>`);
  r.y += 60;
}

function receiptCard(r) {
  r.card(122, (x, y, w) => {
    r.add(r.rect(x + w / 2 - 26, y + 16, 52, 52, 17, r.c.safeSoft));
    r.add(r.icon('checkmark-circle-outline', x + w / 2, y + 42, 30, r.c.safe));
    r.add(r.text('Payment verified (demo)', x + w / 2, y + 86, { size: 12, weight: 700, fill: r.c.safe, anchor: 'middle' }));
    r.add(r.text('₱535.00', x + w / 2, y + 110, { size: 20, weight: 800, fill: r.c.ink, anchor: 'middle' }));
    r.add(r.badge('Demo', x + w - 74, y + 12, 'neutral'));
  });
}

export const SCREENS = [
  // ---------------------------------------------------------------------------
  // AUTH
  // ---------------------------------------------------------------------------
  {
    id: 'auth-welcome',
    file: 'A00_Welcome',
    title: 'Welcome',
    role: 'auth',
    auth: true,
    compactHero: false,
    heroTitle: 'Clean water.\nSafer barangay.',
    subtitle: 'Report water problems, see advisories, and find safe sources in minutes.',
    footer: 'By continuing you agree to the privacy notice (RA 10173).',
    cardHeight: 522,
    drawAuth(a) {
      let y = a.y;
      const features = [
        ['pulse-outline', 'One tap a day', 'Tell the barangay how your water looks and tastes.'],
        ['camera-outline', 'Photo + location', 'Send a clear report with GPS and a photo.'],
        ['map-outline', 'Sources & stations', 'Find safe water sources and refilling stations.'],
      ];
      features.forEach(([iconName, title, body]) => {
        a.add(a.rect(a.x, y, 38, 38, 12, a.c.waterSoft));
        a.add(a.icon(iconName, a.x + 19, y + 19, 19, a.c.water));
        a.add(a.text(title, a.x + 49, y + 15, { size: 12, weight: 700, fill: a.c.ink }));
        a.add(a.text(body, a.x + 49, y + 33, { size: 13, fill: a.c.muted, maxChars: 34, maxLines: 2, lh: 17 }));
        y += 58;
      });
      y += 4;
      a.add(a.button(y, 'Get started', { icon: 'arrow-forward' }));
      y += 66;
      a.add(a.button(y, 'I already have an account', { variant: 'outline' }));
      y += 66;
      a.add(a.demoBox(y, 'DEMO MODE · USE ANY DEMO ACCOUNT', ['Admin', 'BHW', 'Resident']));
      y += 102;
      a.add(a.text('Explore the demo accounts', a.x + a.w / 2, y, { size: 13, fill: a.c.muted, anchor: 'middle' }));
    },
  },
  {
    id: 'auth-login',
    file: 'A01_Login',
    title: 'Login',
    role: 'auth',
    auth: true,
    compactHero: true,
    back: true,
    titleText: 'Welcome back',
    subtitle: 'Sign in to report water issues and see barangay updates.',
    footer: authFooter,
    cardHeight: 472,
    drawAuth(a) {
      let y = a.y;
      a.field('Email or mobile', 'resident1@watertrack.ph', y, { icon: 'mail-outline' });
      y += 70;
      a.field('Password', 'WaterTrack123!', y, { icon: 'lock-closed-outline' });
      a.add(a.icon('eye-outline', a.x + a.w - 22, y + 41, 19, a.c.muted));
      y += 70;
      a.add(a.text('Forgot password?', a.x, y + 8, { size: 13, fill: a.c.water }));
      a.add(a.text('Create account', a.x + a.w, y + 8, { size: 13, fill: a.c.water, anchor: 'end' }));
      y += 26;
      a.add(a.button(y, 'Sign in', { icon: 'log-in-outline' }));
      y += 68;
      a.add(a.demoBox(y, 'QUICK DEMO ACCOUNTS · PASSWORD WATERTRACK123!', ['Admin', 'BHW', 'Resident']));
    },
  },
  {
    id: 'auth-register',
    file: 'A02_Register',
    title: 'Register',
    role: 'auth',
    auth: true,
    compactHero: true,
    back: true,
    titleText: 'Join WaterTrack',
    subtitle: 'Create a resident account for your household.',
    footer: 'Your account is reviewed by the barangay admin.',
    cardHeight: 600,
    drawAuth(a) {
      let y = a.y;
      a.field('Full name', 'Rosa Mendoza', y, { icon: 'person-outline', required: true });
      y += 70;
      a.field('Mobile number', '0917 123 4567', y, { icon: 'call-outline', required: true });
      y += 70;
      a.field('Email (optional)', 'rosa@example.com', y, { icon: 'mail-outline' });
      y += 70;
      a.field('Password', '••••••••', y, { icon: 'lock-closed-outline', required: true });
      y += 70;
      a.add(a.text('Purok', a.x, y + 10, { size: 12, weight: 700, fill: a.c.ink }));
      y += 18;
      a.add(a.chips(y, ['P1 · Mabini', 'P2 · Rizal', 'P3 · Bonifacio', 'P4 · Del Pilar', 'P5 · Malinis'], 'P1 · Mabini'));
      y += 50;
      a.add(a.field('Household ID', 'HH-P1-01', y, { icon: 'home-outline' }));
      y += 70;
      a.add(a.button(y, 'Create account', { icon: 'person-add-outline' }));
      y += 68;
      a.add(a.text('By registering you agree to the data privacy notice.', a.x + a.w / 2, y, { size: 11, fill: a.c.muted, anchor: 'middle' }));
    },
  },
  {
    id: 'auth-otp',
    file: 'A03_OTP',
    title: 'Verify number',
    role: 'auth',
    auth: true,
    compactHero: true,
    back: true,
    titleText: 'Verify OTP',
    subtitle: 'Enter the 6-digit code sent to 0917 123 4567.',
    footer: 'Demo OTP: 123456',
    cardHeight: 390,
    drawAuth(a) {
      let y = a.y;
      a.add(a.rect(a.x + a.w / 2 - 35, y, 70, 70, 22, a.c.waterSoft));
      a.add(a.icon('shield-checkmark-outline', a.x + a.w / 2, y + 35, 32, a.c.water));
      y += 88;
      a.add(a.text('One-time passcode', a.x + a.w / 2, y, { size: 12, weight: 700, fill: a.c.ink, anchor: 'middle' }));
      y += 24;
      const boxW = 44;
      const gap = (a.w - boxW * 6) / 5;
      ['1', '2', '3', '4', '5', '6'].forEach((digit, index) => {
        const bx = a.x + index * (boxW + gap);
        a.add(a.rect(bx, y, boxW, 54, 12, a.c.paper, a.c.water));
        a.add(a.text(digit, bx + boxW / 2, y + 35, { size: 22, weight: 800, fill: a.c.ink, anchor: 'middle' }));
      });
      y += 72;
      a.add(a.button(y, 'Verify code', { icon: 'checkmark-circle-outline' }));
      y += 68;
      a.add(a.text('Resend code', a.x + a.w / 2, y, { size: 13, weight: 700, fill: a.c.water, anchor: 'middle' }));
      y += 30;
      a.add(a.notice?.('') ?? '');
    },
  },
  {
    id: 'auth-forgot',
    file: 'A04_Forgot_Password',
    title: 'Reset password',
    role: 'auth',
    auth: true,
    compactHero: true,
    back: true,
    titleText: 'Reset password',
    subtitle: 'We will send a code to your registered email or mobile.',
    footer: 'Codes expire after 10 minutes.',
    cardHeight: 360,
    drawAuth(a) {
      let y = a.y;
      a.field('Email or mobile', 'resident1@watertrack.ph', y, { icon: 'mail-outline', required: true });
      y += 74;
      a.add(a.button(y, 'Send reset code', { icon: 'send-outline' }));
      y += 68;
      a.add(a.rect(a.x, y, a.w, 82, 12, a.c.waterTint, a.c.line));
      a.add(a.icon('information-circle-outline', a.x + 26, y + 28, 18, a.c.water));
      a.add(a.text('Check your inbox or messages', a.x + 42, y + 24, { size: 12, weight: 700, fill: a.c.ink }));
      a.add(a.text('Use the 6-digit code to choose a new password.', a.x + 42, y + 43, { size: 12, fill: a.c.muted, maxChars: 38 }));
    },
  },
  {
    id: 'auth-pending',
    file: 'A05_Pending_Approval',
    title: 'Pending approval',
    role: 'auth',
    auth: true,
    compactHero: true,
    titleText: 'Waiting for approval',
    subtitle: 'Your account is almost ready.',
    footer: 'You can close the app and come back later. Your registration is saved.',
    cardHeight: 470,
    drawAuth(a) {
      let y = a.y;
      a.add(a.rect(a.x + a.w / 2 - 35, y, 70, 70, 22, a.c.cautionSoft));
      a.add(a.icon('time-outline', a.x + a.w / 2, y + 35, 32, a.c.caution));
      y += 86;
      a.add(a.badge('Pending approval', a.x + a.w / 2 - 58, y, 'caution'));
      y += 38;
      a.add(a.text('The barangay admin is reviewing your registration. You will be able to sign in after approval.', a.x + a.w / 2, y, { size: 13, fill: a.c.muted, anchor: 'middle', maxChars: 40, maxLines: 3, lh: 18 }));
      y += 66;
      a.add(a.rect(a.x, y, a.w, 68, 12, a.c.waterTint, a.c.line));
      a.add(a.text('Liza Mercado', a.x + a.w / 2, y + 25, { size: 12, weight: 700, fill: a.c.ink, anchor: 'middle' }));
      a.add(a.text('bhw6@watertrack.ph · Purok 2 — Rizal', a.x + a.w / 2, y + 44, { size: 11, fill: a.c.muted, anchor: 'middle' }));
      y += 84;
      a.add(a.button(y, 'Check status', { icon: 'refresh-outline' }));
      y += 66;
      a.add(a.button(y, 'Contact barangay', { variant: 'outline', icon: 'chatbubble-ellipses-outline' }));
      y += 66;
      a.add(a.button(y, 'Log out', { variant: 'ghost', icon: 'log-out-outline', h: 38 }));
    },
  },

  // ---------------------------------------------------------------------------
  // RESIDENT
  // ---------------------------------------------------------------------------
  {
    id: 'resident-home',
    file: 'R00_Resident_Home',
    title: 'Resident home',
    role: 'resident',
    tab: 'home',
    header: {
      title: 'Good morning, Juan',
      subtitle: 'Purok 1 — Mabini · Monday, Nov 23',
      right: 'avatar',
    },
    draw(r) {
      homeWelcome(r, { name: 'Juan dela Cruz', purok: 'Purok 1 — Mabini' });

      miniSection(r, 'Your activity');
      r.statStrip([
        { label: 'Total reports', value: 6, icon: 'document-text-outline' },
        { label: 'Open', value: 2, tone: 'caution', icon: 'time-outline' },
        { label: 'Resolved', value: 4, tone: 'safe', icon: 'checkmark-done-outline' },
      ]);

      miniSection(r, 'Quick actions');
      r.quickGrid([
        { icon: 'add-circle-outline', label: 'Report an Issue', note: 'PHOTO + LANDMARK' },
        { icon: 'document-text-outline', label: 'My Reports', note: 'TRACK YOUR TICKETS' },
        { icon: 'map-outline', label: 'Water map', note: 'PUROK SUPPLY' },
        { icon: 'pulse-outline', label: 'Rate water', note: 'DAILY PULSE' },
      ], { h: 46 });

      miniSection(r, 'Water service status');
      serviceStatusCard(r);

      miniSection(r, 'Announcements', 'Advisories');
      r.card(
        84,
        (x, y, w) => {
          r.add(r.rect(x + 14, y + 14, 34, 34, 10, r.c.cautionSoft));
          r.add(r.icon('construct-outline', x + 31, y + 31, 18, r.c.caution));
          r.add(r.text('Line flushing in Purok 1', x + 58, y + 25, { size: 12, weight: 700, fill: r.c.ink, maxChars: 28 }));
          r.add(r.text('Water may look discolored briefly after the flush.', x + 58, y + 42, { size: 11, fill: r.c.muted, maxChars: 40, maxLines: 1 }));
          r.add(r.text('SERVICE UPDATE · 2H AGO', x + 14, y + 74, { size: 9, weight: 700, fill: r.c.muted, letterSpacing: 0.4 }));
          r.add(r.text('View advisory', x + w - 14, y + 74, { size: 11, weight: 700, fill: r.c.caution, anchor: 'end' }));
        },
        { fill: r.c.cautionSoft, stroke: r.c.caution, gap: 0 },
      );
    },
  },
  {
    id: 'resident-explore',
    file: 'R05_Resident_Explore',
    title: 'Resident explore',
    role: 'resident',
    tab: 'explore',
    header: {
      title: 'Explore',
      subtitle: 'Search reports and sources.',
      right: 'avatar',
    },
    draw(r) {
      r.searchBar('Search by ticket, name, place, or keyword');
      r.chips(['All', 'Reports', 'Sources', 'Stations', 'Advisories', 'Outages'], 'All');
      r.add(r.caption('12 RESULTS ACROSS YOUR PUROK', r.x, r.y, r.c.muted));
      r.y += 22;
      exploreGroup(r, {
        title: 'Reports',
        count: 6,
        rows: [
          {
            title: 'Cloudy water at Mabini',
            subtitle: 'WT-2026-001001 · PUROK 1 — MABINI',
            meta: 'Dirty water · Updated 2h ago',
            badge: 'Pending',
            tone: 'caution',
            icon: 'document-text-outline',
          },
          {
            title: 'No water in Rizal',
            subtitle: 'WT-2026-001002 · PUROK 2 — RIZAL',
            meta: 'No water · Updated 6h ago',
            badge: 'In progress',
            tone: 'caution',
            icon: 'document-text-outline',
          },
        ],
      });
      exploreGroup(r, {
        title: 'Water sources',
        count: 2,
        rows: [
          {
            title: 'Mabini Deep Well',
            subtitle: 'WS-P1-01 · PUROK 1 — MABINI',
            meta: 'DEEP WELL · Mabini Street',
            badge: 'Safe',
            tone: 'safe',
            icon: 'water-outline',
          },
          {
            title: 'Mabini Communal Faucet',
            subtitle: 'WS-P1-02 · PUROK 1 — MABINI',
            meta: 'COMMUNAL FAUCET · Mabini Street',
            badge: 'Caution',
            tone: 'caution',
            icon: 'water-outline',
          },
        ],
      });
    },
  },
  {
    id: 'resident-my-reports',
    file: 'R01_My_Reports',
    title: 'My Reports',
    role: 'resident',
    tab: 'my-reports',
    header: { title: 'My Reports', subtitle: 'Track and manage your reports.' },
    draw(r) {
      r.add(r.rect(r.x, r.y, r.w, 42, 12, r.c.paper, r.c.line));
      r.add(r.icon('search', r.x + 22, r.y + 21, 18, r.c.muted));
      r.add(r.text('Search ticket, title, landmark, or details', r.x + 40, r.y + 26, { size: 13, fill: r.c.faint, maxChars: 44, maxLines: 1 }));
      r.y += 54;

      r.chips(['All Reports', 'Pending', 'In Progress', 'Resolved', 'Cancelled'], 'All Reports');

      managementCard(r, {
        title: 'Cloudy water from the communal faucet',
        ticket: 'WT-2026-001001',
        category: 'Dirty water',
        status: 'Pending',
        statusTone: 'caution',
        submitted: 'Nov 20',
        body: 'The water near Mabini Street is cloudy and has a slight smell.',
        landmark: 'Mabini Street corner Rizal Street',
      });

      managementCard(r, {
        title: 'No water in Rizal since morning',
        ticket: 'WT-2026-001002',
        category: 'No water',
        status: 'In Progress',
        statusTone: 'caution',
        submitted: 'Nov 19',
        body: 'Households have had no water since 6 AM. The main line may be affected.',
        landmark: 'Rizal Street near the barangay hall',
        request: 'Relocating to another purok.',
        menu: false,
      });
    },
  },
  {
    id: 'resident-report',
    file: 'R02_Report_Incident',
    title: 'Report an issue',
    role: 'resident',
    tab: 'report',
    header: {
      title: 'Report an issue',
      subtitle: 'Photo, landmark, and details.',
      right: 'avatar',
    },
    draw(r) {
      r.card(64, (x, y, w) => {
        r.add(r.rect(x + 14, y + 13, 38, 38, 12, r.c.waterSoft));
        r.add(r.icon('location-outline', x + 33, y + 32, 19, r.c.water));
        r.add(r.text('Purok 1 — Mabini', x + 62, y + 28, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('Routed to your purok BHW responder.', x + 62, y + 44, { size: 11, fill: r.c.muted, maxChars: 44 }));
        r.add(r.text('STEP 1 OF 2', x + w - 14, y + 22, { size: 9, weight: 700, fill: r.c.water, anchor: 'end', letterSpacing: 0.4 }));
      });
      r.card(530, (x, y, w) => {
        const px = x + 16;
        const pw = w - 32;
        let yy = y + 16;

        r.add(r.text('Title', px, yy + 10, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('REQUIRED', px + pw, yy + 10, { size: 9, weight: 700, fill: r.c.danger, anchor: 'end', letterSpacing: 0.4 }));
        yy += 18;
        r.add(r.rect(px, yy, pw, 46, 12, r.c.paper, r.c.line));
        r.add(r.text('Cloudy water from the communal faucet', px + 12, yy + 29, { size: 14, fill: r.c.ink, maxChars: 38, maxLines: 1 }));
        yy += 60;

        r.add(r.text('What happened?', px, yy + 10, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('REQUIRED', px + pw, yy + 10, { size: 9, weight: 700, fill: r.c.danger, anchor: 'end', letterSpacing: 0.4 }));
        yy += 18;
        r.add(r.rect(px, yy, pw, 78, 12, r.c.paper, r.c.line));
        r.add(r.text('The water near Mabini Street is cloudy and has a slight smell since this morning.', px + 12, yy + 24, { size: 14, fill: r.c.ink, maxChars: 38, maxLines: 3, lh: 18 }));
        yy += 92;

        r.add(r.text('Landmark', px, yy + 10, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('REQUIRED', px + pw, yy + 10, { size: 9, weight: 700, fill: r.c.danger, anchor: 'end', letterSpacing: 0.4 }));
        yy += 18;
        r.add(r.rect(px, yy, pw, 46, 12, r.c.paper, r.c.line));
        r.add(r.icon('location-outline', px + 20, yy + 23, 18, r.c.muted));
        r.add(r.text('Enter a nearby landmark or recognizable place', px + 38, yy + 29, { size: 11, fill: r.c.faint, maxChars: 46, maxLines: 1 }));
        yy += 60;

        r.add(r.text('GPS location', px, yy + 10, { size: 12, weight: 700, fill: r.c.ink }));
        yy += 18;
        r.add(r.rect(px, yy, pw, 56, 12, r.c.waterTint, r.c.line));
        r.add(r.rect(px + 10, yy + 12, 32, 32, 10, r.c.waterSoft));
        r.add(r.icon('location-outline', px + 26, yy + 28, 17, r.c.water));
        r.add(r.text('Use my current location', px + 50, yy + 24, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('GPS is attached to this report.', px + 50, yy + 41, { size: 11, fill: r.c.muted }));
        r.add(r.text('GET GPS', px + pw - 12, yy + 31, { size: 10, weight: 700, fill: r.c.water, anchor: 'end', letterSpacing: 0.4 }));
        yy += 66;

        r.add(r.text('Photo attachment', px, yy + 10, { size: 12, weight: 700, fill: r.c.ink }));
        yy += 18;
        r.add(r.rect(px, yy, pw, 84, 12, r.c.waterTint, r.c.line));
        r.add(r.rect(px + pw / 2 - 20, yy + 18, 40, 40, 12, r.c.waterSoft));
        r.add(r.icon('camera-outline', px + pw / 2, yy + 38, 20, r.c.water));
        r.add(r.text('Add a photo', px + pw / 2, yy + 68, { size: 11, weight: 700, fill: r.c.muted, anchor: 'middle' }));
        yy += 92;

        r.add(r.button(px, yy, pw, 'Review report', { icon: 'arrow-forward-outline', h: 54, size: 16 }));
        r.add(r.text('Next: review the details and confirm submission.', px + pw / 2, yy + 70, { size: 9, fill: r.c.faint, anchor: 'middle' }));
      });
    },
  },
  {
    id: 'resident-report-review',
    file: 'R06_Report_Review',
    title: 'Review report',
    role: 'resident',
    tab: 'report',
    header: {
      title: 'Review your report',
      subtitle: 'Check details before submitting.',
      right: 'avatar',
    },
    draw(r) {
      stepBar(r, 'STEP 2 OF 2 · REVIEW & CONFIRM', 2, 2);
      r.card(180, (x, y, w) => {
        r.add(r.rect(x + 1, y + 1, w - 2, 92, 15, r.c.waterTint));
        r.add(r.icon('image-outline', x + w / 2, y + 40, 26, r.c.water));
        r.add(r.text('Photo attached', x + w / 2, y + 66, { size: 10, weight: 700, fill: r.c.muted, anchor: 'middle' }));
        r.add(r.badge('Purok 1 — Mabini', x + 14, y + 102, 'water'));
        r.add(r.badge('Online', x + 132, y + 102, 'safe'));
        r.add(r.text('Cloudy water from the communal faucet', x + 14, y + 138, { size: 13, weight: 700, fill: r.c.ink, maxChars: 40, maxLines: 1 }));
        r.add(r.text('The water near Mabini Street is cloudy and has a slight smell since this morning.', x + 14, y + 156, { size: 10, fill: r.c.muted, maxChars: 54, maxLines: 2, lh: 13 }));
      });
      r.infoRows([
        { label: 'Landmark', value: 'Mabini Street corner Rizal Street' },
        { label: 'GPS location', value: '14.1704, 121.2401' },
        { label: 'Purok', value: 'Purok 1 — Mabini' },
        { label: 'Reported by', value: 'Juan dela Cruz' },
      ]);
      r.notice({ title: 'Confirming creates a ticket number.', tone: 'water', icon: 'information-circle-outline' });
      r.add(r.button(r.x, r.y, r.w, 'Confirm & submit report', { icon: 'checkmark-circle-outline', h: 46 }));
      r.y += 56;
      r.add(r.button(r.x, r.y, r.w, 'Edit details', { variant: 'outline', icon: 'create-outline', h: 46 }));
      r.y += 56;
      r.add(r.text('You can go back and edit the photo, landmark, or description.', r.x + r.w / 2, r.y + 4, { size: 10, fill: r.c.muted, anchor: 'middle' }));
    },
  },
  {
    id: 'resident-alerts',
    file: 'R03_Resident_Alerts',
    title: 'Resident alerts',
    role: 'resident',
    header: { title: 'Alerts', subtitle: 'Service updates and activity.', back: true },
    draw(r) {
      r.chips(['All', 'Incidents', 'Advisories', 'Outages'], 'All');
      r.list(NOTIFICATION_ROWS, { h: 96 });
    },
  },
  {
    id: 'resident-profile',
    file: 'R04_Resident_Profile',
    title: 'Resident profile',
    role: 'resident',
    tab: 'profile',
    header: { title: 'Profile', subtitle: 'Account and app settings.' },
    draw(r) {
      r.profileCard({ name: 'Juan dela Cruz', email: 'resident1@watertrack.ph', purok: 'Purok 1 — Mabini', role: 'Resident', household: 'HH-P1-01' });
      r.card(128, (x, y, w) => {
        r.add(r.text('Appearance & language', x + 14, y + 22, { size: 12, weight: 700, fill: r.c.ink }));
        const segW = (w - 36) / 3;
        ['Light', 'Dark', 'System'].forEach((label, index) => {
          const sx = x + 14 + index * (segW + 4);
          const active = label === 'System';
          r.add(r.rect(sx, y + 32, segW, 30, 9, active ? r.c.waterSoft : r.c.paper, active ? r.c.water : r.c.line));
          r.add(r.text(label, sx + segW / 2, y + 51, { size: 11, weight: 700, fill: active ? r.c.waterDark : r.c.muted, anchor: 'middle' }));
        });
        r.add(r.text('Language', x + 14, y + 84, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        let cx = x + 14;
        ['English', 'Filipino', 'Bisaya'].forEach((label, index) => {
          const width = index === 0 ? 62 : index === 1 ? 66 : 58;
          const active = index === 0;
          r.add(r.rect(cx, y + 92, width, 28, 999, active ? r.c.water : r.c.paper, active ? r.c.water : r.c.line));
          r.add(r.text(label, cx + width / 2, y + 110, { size: 10, weight: 700, fill: active ? r.c.white : r.c.muted, anchor: 'middle' }));
          cx += width + 6;
        });
      });
      r.card(68, (x, y, w) => {
        r.add(r.text('Notifications', x + 14, y + 24, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('In-app alerts and report updates.', x + 14, y + 41, { size: 11, fill: r.c.muted, maxChars: 32 }));
        settingSwitch(r, x, y + 4, w, '', null, true);
      });
      r.actionRows([
        { icon: 'shield-checkmark-outline', label: 'Privacy notice' },
        { icon: 'help-circle-outline', label: 'Help & support', value: 'Reporting guide' },
        { icon: 'refresh-outline', label: 'Reset demo data', tone: 'danger' },
      ]);
      r.add(r.button(r.x, r.y, r.w, 'Log out', { variant: 'ghost', icon: 'log-out-outline', h: 44 }));
      r.y += 52;
      r.add(r.text('WaterTrack · v1.0.0', r.x + r.w / 2, r.y, { size: 10, fill: r.c.muted, anchor: 'middle' }));
    },
  },
  {
    id: 'resident-explore-empty',
    file: 'R07_Explore_Empty',
    title: 'Explore · no matches',
    role: 'resident',
    tab: 'explore',
    header: {
      title: 'Explore',
      subtitle: 'Search reports and sources.',
      right: 'avatar',
    },
    draw(r) {
      r.add(r.rect(r.x, r.y, r.w, 46, 12, r.c.paper, r.c.line));
      r.add(r.icon('search', r.x + 22, r.y + 23, 18, r.c.muted));
      r.add(r.text('Rizal pump station', r.x + 40, r.y + 28, { size: 14, fill: r.c.ink, maxChars: 34 }));
      r.add(r.icon('close-circle', r.x + r.w - 22, r.y + 23, 18, r.c.faint));
      r.y += 62;
      r.chips(['All', 'Reports', 'Sources', 'Stations', 'Advisories', 'Outages'], 'All');
      r.add(r.caption('0 RESULTS', r.x, r.y, r.c.muted));
      r.y += 22;
      r.emptyCard({
        title: 'No matches found',
        body: 'Nothing matched “Rizal pump station”. Try a ticket number, source name, or another keyword.',
        icon: 'search-outline',
      });
      r.add(r.button(r.x, r.y, r.w, 'Clear filters', { variant: 'outline', icon: 'refresh-outline' }));
    },
  },

  // ---------------------------------------------------------------------------
  // BHW
  // ---------------------------------------------------------------------------
  {
    id: 'bhw-dashboard',
    file: 'B00_BHW_Dashboard',
    title: 'BHW dashboard',
    role: 'bhw',
    tab: 'home',
    header: { title: 'Dashboard', subtitle: 'Purok 1 — Mabini · Field desk', user: 'Ana Reyes' },
    draw(r) {
      r.hero({
        kicker: 'TODAY’S FIELD WORK',
        title: '4 open tasks today',
        subtitle: '3 tests due · 312 residents',
        icon: 'medkit-outline',
        tone: 'water',
        actions: [
          { title: 'My tasks', icon: 'clipboard-outline', width: 146 },
          { title: 'Scan QR', icon: 'qr-code-outline', width: 128 },
        ],
      });
      r.statTiles([
        { label: 'Assigned tasks', value: 4, note: 'Open tasks assigned to you', icon: 'clipboard-outline', tone: 'caution' },
        { label: 'Due tests', value: 3, note: 'Sources not tested in 30 days', icon: 'flask-outline', tone: 'caution' },
        { label: 'Sanitation score', value: 74, note: 'Purok 1 latest survey', icon: 'home-outline', tone: 'caution' },
        { label: 'Health watch', value: 2, note: 'Watch risk in the last 14 days', icon: 'medkit-outline', tone: 'caution' },
      ]);
      miniSection(r, 'Quick actions');
      r.quickGrid([
        { icon: 'qr-code-outline', label: 'Scan source QR', note: 'OPEN A SOURCE FAST' },
        { icon: 'flask-outline', label: 'Log a test', note: 'WATER QUALITY' },
        { icon: 'clipboard-outline', label: 'Inspect station', note: 'COMPLIANCE CHECK' },
        { icon: 'home-outline', label: 'Sanitation survey', note: 'HOUSEHOLD CHECK' },
      ], { h: 46 });
    },
  },
  {
    id: 'bhw-explore',
    file: 'B05_BHW_Explore',
    title: 'BHW explore',
    role: 'bhw',
    tab: 'explore',
    header: {
      title: 'Explore',
      subtitle: 'Search reports and sources.',
      user: 'Ana Reyes',
    },
    draw(r) {
      r.searchBar('Search by ticket, name, place, or keyword');
      r.chips(['All', 'Reports', 'Tasks', 'Sources', 'Stations', 'Advisories', 'Outages'], 'All');
      r.add(r.caption('16 RESULTS ACROSS YOUR PUROK', r.x, r.y, r.c.muted));
      r.y += 22;
      exploreGroup(r, {
        title: 'Reports',
        count: 4,
        rows: [
          {
            title: 'Cloudy water at Mabini',
            subtitle: 'WT-2026-001001 · PUROK 1 — MABINI',
            meta: 'Dirty water · Updated 2h ago',
            badge: 'Assigned',
            tone: 'caution',
            icon: 'document-text-outline',
          },
          {
            title: 'Broken pipe at school',
            subtitle: 'WT-2026-001003 · PUROK 3 — BONIFACIO',
            meta: 'Broken pipe · Updated 1h ago',
            badge: 'In progress',
            tone: 'caution',
            icon: 'document-text-outline',
          },
        ],
      });
      exploreGroup(r, {
        title: 'My tasks',
        count: 3,
        rows: [
          {
            title: 'Cloudy water at Mabini',
            subtitle: 'WT-2026-001001 · PUROK 1 — MABINI',
            meta: 'Assigned to you',
            badge: 'Assigned',
            tone: 'caution',
            icon: 'clipboard-outline',
          },
          {
            title: 'Rizal Spring source test',
            subtitle: 'WS-P2-01 · PUROK 2 — RIZAL',
            meta: 'Due test · Last tested 4h ago',
            badge: 'Due',
            tone: 'danger',
            icon: 'flask-outline',
          },
        ],
      });
    },
  },
  {
    id: 'bhw-tasks',
    file: 'B01_BHW_Tasks',
    title: 'BHW tasks',
    role: 'bhw',
    tab: 'tasks',
    header: { title: 'My tasks', subtitle: 'Assigned reports and follow-ups.', user: 'Ana Reyes' },
    draw(r) {
      r.searchBar('Search ticket, title, or purok');
      r.chips(['All', 'Assigned', 'In progress', 'Resolved'], 'All');
      incidentList(r, 4);
    },
  },
  {
    id: 'bhw-scan',
    file: 'B02_BHW_Scan_QR',
    title: 'Scan source QR',
    role: 'bhw',
    tab: 'scan',
    header: { title: 'Scan source QR', subtitle: 'Scan a tag or enter a code.', user: 'Ana Reyes' },
    draw(r) {
      r.scanCard();
      r.notice({ title: 'Offline-ready', body: 'Scans are saved locally and synced when you are back online.', tone: 'water', icon: 'cloud-offline-outline' });
      r.chips(['WS-P1-01', 'WS-P2-01', 'WS-P3-01'], 'WS-P1-01');
    },
  },
  {
    id: 'bhw-alerts',
    file: 'B03_BHW_Alerts',
    title: 'BHW alerts',
    role: 'bhw',
    header: { title: 'Alerts', subtitle: 'Barangay updates and activity.', back: true, user: 'Ana Reyes' },
    draw(r) {
      r.chips(['All', 'Incidents', 'Advisories', 'Outages'], 'All');
      notificationList(r, 5);
    },
  },
  {
    id: 'bhw-profile',
    file: 'B04_BHW_Profile',
    title: 'BHW profile',
    role: 'bhw',
    tab: 'profile',
    header: { title: 'Profile', subtitle: 'BHW account and field tools.', user: 'Ana Reyes' },
    draw(r) {
      r.profileCard({ name: 'Ana Reyes', email: 'bhw1@watertrack.ph', purok: 'Purok 1 — Mabini', role: 'BHW', household: 'BHW · Purok 1' });
      miniSection(r, 'Field tools');
      r.actionRows([
        { icon: 'clipboard-outline', label: 'My tasks', value: '4 open' },
        { icon: 'flask-outline', label: 'Source tests', value: '3 due' },
        { icon: 'cloud-offline-outline', label: 'Sync center', value: 'Online' },
      ]);
      miniSection(r, 'App preferences');
      r.actionRows([
        { icon: 'contrast-outline', label: 'Theme', value: 'System' },
        { icon: 'language-outline', label: 'Language', value: 'English' },
        { icon: 'help-circle-outline', label: 'Help & support', value: 'Reporting guide' },
      ]);
      r.add(r.button(r.x, r.y, r.w, 'Log out', { variant: 'ghost', icon: 'log-out-outline', h: 44 }));
    },
  },

  // ---------------------------------------------------------------------------
  // ADMIN
  // ---------------------------------------------------------------------------
  {
    id: 'admin-dashboard',
    file: 'D00_Admin_Dashboard',
    title: 'Admin dashboard',
    role: 'admin',
    tab: 'overview',
    header: { title: 'Barangay overview', subtitle: 'Barangay San Isidro · San Isidro', user: 'Maria Santos' },
    draw(r) {
      r.hero({
        kicker: 'BARANGAY COMMAND CENTER',
        title: 'Barangay San Isidro',
        subtitle: '1,435 residents · 5 puroks · 10 water sources',
        icon: 'shield-checkmark-outline',
        tone: 'ink',
        stats: [
          { value: 5, label: 'Open incidents' },
          { value: 2, label: 'Pending users' },
          { value: '78%', label: 'Clear water today' },
        ],
        actions: [
          { title: 'Review incidents', icon: 'alert-circle-outline', width: 158 },
          { title: 'Approve users', icon: 'person-add-outline', width: 142 },
        ],
      });
      r.statStrip([
        { label: 'Open', value: 5, note: 'Incidents', icon: 'alert-circle-outline', tone: 'caution' },
        { label: 'Unsafe', value: 1, note: 'Sources', icon: 'water-outline', tone: 'danger' },
        { label: 'Pending', value: 2, note: 'Approvals', icon: 'people-outline', tone: 'caution' },
        { label: 'Sanitation', value: 75, note: 'Average score', icon: 'home-outline', tone: 'caution' },
      ]);
      r.section('Command tools');
      r.quickGrid([
        { icon: 'alert-circle-outline', label: 'Incidents', note: 'VERIFY + ASSIGN' },
        { icon: 'bar-chart-outline', label: 'Analytics', note: 'EXPORT CSV / PDF' },
        { icon: 'people-outline', label: 'Users', note: 'APPROVALS + ROLES' },
        { icon: 'settings-outline', label: 'Settings', note: 'THRESHOLDS' },
      ], { h: 46 });
      r.chartCard({
        title: 'Incident trend',
        subtitle: 'Reports created in the last 7 days.',
        totalLabel: '12 total',
        data: [
          { label: 'M', value: 1 },
          { label: 'T', value: 3 },
          { label: 'W', value: 2 },
          { label: 'T', value: 4 },
          { label: 'F', value: 1 },
          { label: 'S', value: 2 },
          { label: 'S', value: 3 },
        ],
        height: 80,
      });
    },
  },
  {
    id: 'admin-explore',
    file: 'D05_Admin_Explore',
    title: 'Admin explore',
    role: 'admin',
    tab: 'explore',
    header: {
      title: 'Explore',
      subtitle: 'Search reports and sources.',
      user: 'Maria Santos',
    },
    draw(r) {
      r.searchBar('Search by ticket, name, place, or keyword');
      r.chips(['All', 'Reports', 'Tasks', 'Sources', 'Stations', 'Advisories', 'Outages', 'People'], 'All');
      r.add(r.caption('51 RESULTS ACROSS THE BARANGAY', r.x, r.y, r.c.muted));
      r.y += 22;
      exploreGroup(r, {
        title: 'Reports',
        count: 6,
        rows: [
          {
            title: 'Cloudy water at Mabini',
            subtitle: 'WT-2026-001001 · PUROK 1 — MABINI',
            meta: 'Dirty water · Updated 2h ago',
            badge: 'Assigned',
            tone: 'caution',
            icon: 'document-text-outline',
          },
          {
            title: 'Broken pipe at school',
            subtitle: 'WT-2026-001003 · PUROK 3 — BONIFACIO',
            meta: 'Broken pipe · Updated 1h ago',
            badge: 'In progress',
            tone: 'danger',
            icon: 'document-text-outline',
          },
        ],
      });
      exploreGroup(r, {
        title: 'People',
        count: 21,
        rows: [
          {
            title: 'Liza Mercado',
            subtitle: 'BHW · BHW6@WATERTRACK.PH',
            meta: 'Purok 2 — Rizal',
            badge: 'Pending',
            tone: 'caution',
            icon: 'person-outline',
          },
          {
            title: 'Ana Reyes',
            subtitle: 'BHW · BHW1@WATERTRACK.PH',
            meta: 'Purok 1 — Mabini',
            badge: 'Active',
            tone: 'safe',
            icon: 'medkit-outline',
          },
        ],
      });
    },
  },
  {
    id: 'admin-incidents',
    file: 'D01_Admin_Incidents',
    title: 'Admin incidents',
    role: 'admin',
    tab: 'incidents',
    header: { title: 'Incidents', subtitle: 'Verify, assign, and close.', user: 'Maria Santos' },
    draw(r) {
      r.searchBar('Search ticket, title, or details');
      r.chips(['All', 'Submitted', 'Verified', 'Assigned', 'In progress', 'Cancelled'], 'All');
      r.chips(['All puroks', 'P1', 'P2', 'P3', 'P4', 'P5'], 'All puroks');
      incidentList(r, 3);
    },
  },
  {
    id: 'admin-reports',
    file: 'D02_Admin_Reports',
    title: 'Admin reports',
    role: 'admin',
    tab: 'reports',
    header: { title: 'Reports', subtitle: 'Analytics, trends, and exports.', user: 'Maria Santos' },
    draw(r) {
      r.card(142, (x, y, w) => {
        r.add(r.caption('Reporting period', x + 16, y + 23, r.c.water));
        r.add(r.text('30 days', x + 16, y + 51, { size: 22, weight: 800, fill: r.c.ink }));
        r.add(r.text('Incident trend and export window. All-time totals remain below.', x + 16, y + 73, { size: 12, fill: r.c.muted, maxChars: 40, maxLines: 2 }));
        r.add(r.icon('bar-chart-outline', x + w - 38, y + 38, 30, r.c.water));
        r.chipsAt?.(0, 0);
        let cx = x + 16;
        ['7 days', '30 days', '90 days'].forEach((label, index) => {
          const width = 64;
          const active = index === 1;
          r.add(r.rect(cx, y + 100, width, 30, 999, active ? r.c.water : r.c.paper, active ? r.c.water : r.c.line));
          r.add(r.text(label, cx + width / 2, y + 120, { size: 11, weight: 700, fill: active ? r.c.white : r.c.muted, anchor: 'middle' }));
          cx += width + 7;
        });
      });
      r.statStrip([
        { label: 'Open', value: 5, note: 'Incidents', icon: 'alert-circle-outline', tone: 'caution' },
        { label: 'Unsafe', value: 1, note: 'Sources', icon: 'water-outline', tone: 'danger' },
        { label: 'Sanitation', value: 75, note: 'Average', icon: 'home-outline', tone: 'caution' },
        { label: 'Clear water', value: '78%', note: 'Today', icon: 'pulse-outline', tone: 'safe' },
      ]);
      r.chartCard({
        title: 'Incident trend',
        subtitle: 'Reports created per day.',
        totalLabel: '12 in 7d',
        data: [
          { label: 'M', value: 1 },
          { label: 'T', value: 3 },
          { label: 'W', value: 2 },
          { label: 'T', value: 4 },
          { label: 'F', value: 1 },
          { label: 'S', value: 2 },
          { label: 'S', value: 3 },
        ],
        height: 90,
      });
      r.exportGrid();
    },
  },
  {
    id: 'admin-users',
    file: 'D03_Admin_Users',
    title: 'Admin users',
    role: 'admin',
    tab: 'users',
    header: { title: 'Users', subtitle: '21 accounts · 1 pending approval', right: 'addStaff', user: 'Maria Santos' },
    draw(r) {
      r.searchBar('Search name, email, or mobile');
      r.chips(['Pending (1)', 'Residents', 'BHW', 'Admins', 'All'], 'Pending (1)');
      r.list(
        [
          {
            title: 'Liza Mercado',
            subtitle: 'BHW6@WATERTRACK.PH',
            body: 'BHW · Pending · Purok 2 — Rizal',
            meta: 'Mobile: 0917 000 0007 · Joined today',
            leading: 'avatar',
            badge: 'Pending',
            badgeTone: 'caution',
            chevron: false,
            h: 126,
          },
          {
            title: 'Ana Reyes',
            subtitle: 'BHW1@WATERTRACK.PH',
            body: 'BHW · Active · Purok 1 — Mabini',
            meta: 'Mobile: 0917 000 0002 · Joined 90 days ago',
            leading: 'avatar',
            badge: 'Active',
            badgeTone: 'safe',
            chevron: false,
            h: 126,
          },
          {
            title: 'Maria Santos',
            subtitle: 'ADMIN@WATERTRACK.PH',
            body: 'Admin · Active · Purok 1 — Mabini',
            meta: 'Mobile: 0917 000 0001 · Joined 120 days ago',
            leading: 'avatar',
            badge: 'Admin',
            badgeTone: 'water',
            chevron: false,
            h: 126,
          },
        ],
        { h: 126 },
      );
    },
  },
  {
    id: 'admin-more',
    file: 'D04_Admin_More',
    title: 'Admin more',
    role: 'admin',
    tab: 'more',
    header: { title: 'More', subtitle: 'Admin account and settings.', user: 'Maria Santos' },
    draw(r) {
      r.profileCard({ name: 'Maria Santos', email: 'admin@watertrack.ph', purok: 'Purok 1 — Mabini', role: 'Admin', household: 'BARANGAY ADMIN' });
      miniSection(r, 'Barangay management');
      r.actionRows([
        { icon: 'settings-outline', label: 'Barangay settings' },
        { icon: 'megaphone-outline', label: 'Advisories', value: '4 active' },
        { icon: 'time-outline', label: 'Outage board', value: '1 ongoing' },
      ]);
      miniSection(r, 'App preferences');
      r.actionRows([
        { icon: 'contrast-outline', label: 'Theme', value: 'System' },
        { icon: 'language-outline', label: 'Language', value: 'English' },
        { icon: 'help-circle-outline', label: 'Help & support', value: 'Admin guide' },
      ]);
      r.add(r.button(r.x, r.y, r.w, 'Log out', { variant: 'ghost', icon: 'log-out-outline', h: 44 }));
    },
  },

  // ---------------------------------------------------------------------------
  // SHARED
  // ---------------------------------------------------------------------------
  {
    id: 'shared-report-success',
    file: 'S18_Report_Success',
    title: 'Report submitted',
    role: 'shared',
    header: { title: 'Report submitted', subtitle: 'Confirmation and ticket details.' },
    draw(r) {
      r.card(
        178,
        (x, y, w) => {
          r.add(`<circle cx="${x + w / 2}" cy="${y + 42}" r="30" fill="${r.c.safe}"/>`);
          r.add(r.icon('checkmark', x + w / 2, y + 42, 32, r.c.white));
          r.add(r.text('Report submitted successfully', x + w / 2, y + 94, { size: 17, weight: 700, fill: r.c.ink, anchor: 'middle', maxChars: 34 }));
          r.add(r.text('Barangay staff have received your report and will review it.', x + w / 2, y + 114, { size: 11, fill: r.c.muted, anchor: 'middle', maxChars: 44, maxLines: 2, lh: 14 }));
          r.add(r.rect(x + 16, y + 136, w - 32, 32, 10, r.c.paper, r.c.line));
          r.add(r.text('REFERENCE NUMBER', x + 26, y + 150, { size: 8, weight: 700, fill: r.c.muted, letterSpacing: 0.4 }));
          r.add(r.text('WT-2026-001005', x + w - 26, y + 158, { size: 14, weight: 800, fill: r.c.waterDark, anchor: 'end', mono: true, letterSpacing: 0.6 }));
        },
        { fill: r.c.safeSoft, stroke: r.c.safe },
      );
      miniSection(r, 'Submission details');
      r.infoRows([
        { label: 'Date & time', value: 'Nov 23, 2026 · 9:41 AM' },
        { label: 'Purok', value: 'Purok 1 — Mabini' },
        { label: 'Landmark', value: 'Mabini Street corner Rizal Street' },
      ]);
      miniSection(r, 'Report summary');
      r.card(104, (x, y, w) => {
        r.add(r.text('Cloudy water from the communal faucet', x + 14, y + 22, { size: 12, weight: 700, fill: r.c.ink, maxChars: 30, maxLines: 2, lh: 15 }));
        r.add(r.badge('Submitted', x + w - 82, y + 12, 'water'));
        r.add(r.text('The water near Mabini Street is cloudy and has a slight smell since this morning.', x + 14, y + 58, { size: 10, fill: r.c.muted, maxChars: 54, maxLines: 2, lh: 14 }));
        r.add(r.text('PHOTO ATTACHED', x + 14, y + 92, { size: 8, weight: 700, fill: r.c.faint, letterSpacing: 0.4 }));
      });
      r.add(r.button(r.x, r.y, r.w, 'View report details', { icon: 'open-outline', h: 46 }));
      r.y += 56;
      r.add(r.button(r.x, r.y, r.w, 'Back to Home', { variant: 'outline', icon: 'home-outline', h: 46 }));
    },
  },
  {
    id: 'shared-rate-water',
    file: 'S00_Rate_Water',
    title: 'Rate water',
    role: 'shared',
    header: { title: 'Rate your water', subtitle: 'Update today’s purok pulse.' },
    draw(r) {
      r.notice({ title: 'Today’s pulse is recorded', body: 'You can update your rating until 11:59 PM.', tone: 'safe', icon: 'checkmark-circle-outline' });
      r.card(250, (x, y, w) => {
        r.add(r.text('How does your water look?', x + 16, y + 26, { size: 17, weight: 700, fill: r.c.ink }));
        const options = [
          ['water-outline', 'Clear', 'Safe', 'safe'],
          ['cloudy-outline', 'Cloudy', 'Caution', 'caution'],
          ['thumbs-down-outline', 'Bad taste', 'Poor', 'danger'],
          ['close-circle-outline', 'No supply', 'None', 'water'],
        ];
        const tileW = (w - 42) / 2;
        options.forEach(([iconName, label, help, tone], index) => {
          const col = index % 2;
          const row = Math.floor(index / 2);
          const tx = x + 16 + col * (tileW + 10);
          const ty = y + 48 + row * 76;
          const toneColor = { safe: r.c.safe, caution: r.c.caution, danger: r.c.danger, water: r.c.water }[tone];
          const active = index === 0;
          r.add(r.rect(tx, ty, tileW, 66, 12, active ? `${toneColor}18` : r.c.paper, active ? toneColor : r.c.line));
          r.add(r.rect(tx + 10, ty + 17, 32, 32, 10, active ? toneColor : r.c.lineSoft));
          r.add(r.icon(iconName, tx + 26, ty + 33, 17, active ? r.c.white : toneColor));
          r.add(r.text(label, tx + 50, ty + 28, { size: 12, weight: 700, fill: r.c.ink, maxChars: 16 }));
          r.add(r.text(help, tx + 50, ty + 44, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        });
        r.add(r.text('Add a note', x + 16, y + 208, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.rect(x + 16, y + 222, w - 32, 0, 0, 'transparent'));
      });
      r.form(
        [
          { label: 'Note (optional)', placeholder: 'Tell the barangay what you noticed.', multiline: true, value: 'Slightly cloudy after the rain, but no smell.' },
          { label: 'Photo (optional)', type: 'chips', options: ['Add photo'], selected: '' },
        ],
        'Save rating',
        { icon: 'checkmark' },
      );
    },
  },
  {
    id: 'shared-incident-detail',
    file: 'S02_Incident_Detail',
    title: 'Incident detail',
    role: 'shared',
    header: { title: 'Incident detail', subtitle: 'WT-2026-001001 · Purok 1 — Mabini' },
    draw(r) {
      r.card(238, (x, y, w) => {
        r.add(r.badge('Assigned', x + 16, y + 16, 'caution'));
        r.add(r.badge('High', x + 92, y + 16, 'caution'));
        r.add(r.text('Cloudy water from the communal faucet', x + 16, y + 58, { size: 22, weight: 800, fill: r.c.ink, maxChars: 26, maxLines: 2 }));
        r.add(r.text('WT-2026-001001 · Dirty water · 5h ago', x + 16, y + 100, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3, maxChars: 40 }));
        r.add(r.text('The water coming from the faucet near Mabini Street is cloudy and has a slight smell since this morning.', x + 16, y + 124, { size: 13, fill: r.c.muted, maxChars: 42, maxLines: 3, lh: 18 }));
        r.add(r.rect(x + 16, y + 180, 94, 44, 10, r.c.waterTint, r.c.line));
        r.add(r.icon('image-outline', x + 63, y + 202, 20, r.c.water));
        r.add(r.text('Photo attached', x + 122, y + 198, { size: 11, weight: 700, fill: r.c.ink }));
        r.add(r.text('Mabini Street corner Rizal Street', x + 122, y + 214, { size: 10, fill: r.c.muted, maxChars: 24 }));
      });
      r.infoRows([
        { label: 'Assigned to', value: 'Ana Reyes' },
        { label: 'Purok', value: 'Purok 1 — Mabini' },
        { label: 'Last update', value: '3h ago' },
      ]);
      r.section('Update timeline');
      r.timeline([
        { title: 'Report submitted', body: 'Juan dela Cruz attached a photo.', time: '5h ago', tone: 'water' },
        { title: 'Verified by admin', body: 'The barangay office confirmed the report.', time: '4h ago', tone: 'safe' },
        { title: 'Assigned to BHW', body: 'Ana Reyes will inspect the faucet.', time: '3h ago', tone: 'caution' },
      ]);
    },
  },
  {
    id: 'shared-notifications',
    file: 'S03_Notifications',
    title: 'Notifications',
    role: 'shared',
    header: { title: 'Notifications', subtitle: 'Updates across the barangay.', back: true },
    draw(r) {
      r.chips(['All', 'Incidents', 'Advisories', 'Outages', 'Tests'], 'All');
      notificationList(r, 5);
    },
  },
  {
    id: 'shared-sources',
    file: 'S04_Water_Sources',
    title: 'Water sources',
    role: 'shared',
    header: { title: 'Water sources', subtitle: '10 sources across 5 puroks.', back: true },
    draw(r) {
      r.searchBar('Search source name or code');
      r.chips(['All', 'Safe', 'Caution', 'Unsafe', 'No data'], 'All');
      sourceList(r, 4);
    },
  },
  {
    id: 'shared-source-detail',
    file: 'S05_Source_Detail',
    title: 'Source detail',
    role: 'shared',
    header: { title: 'Water source', subtitle: 'WS-P1-01 · Mabini Deep Well', back: true },
    draw(r) {
      r.card(198, (x, y, w) => {
        r.add(r.rect(x + 16, y + 16, 64, 64, 18, r.c.waterSoft));
        r.add(r.icon('water-outline', x + 48, y + 48, 32, r.c.water));
        r.add(r.badge('Safe', x + w - 66, y + 16, 'safe'));
        r.add(r.text('Mabini Deep Well', x + 16, y + 104, { size: 22, weight: 800, fill: r.c.ink, maxChars: 24 }));
        r.add(r.text('Deep well · Purok 1 — Mabini', x + 16, y + 126, { size: 12, fill: r.c.muted, maxChars: 34 }));
        r.add(r.text('Chlorine residual is within range. Latest test passed all criteria.', x + 16, y + 148, { size: 12, fill: r.c.muted, maxChars: 42, maxLines: 2, lh: 17 }));
        r.add(r.text('Last tested 2h ago · Barangay San Isidro', x + 16, y + 184, { size: 10, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
      });
      r.infoRows([
        { label: 'Location', value: 'Mabini Street, near the hall' },
        { label: 'Coordinates', value: '14.1704, 121.2401' },
        { label: 'Operator', value: 'Barangay San Isidro' },
        { label: 'QR token', value: 'WT1:WS-P1-01-1000' },
      ]);
      r.qrCard({ title: 'Source QR', code: 'WT1:WS-P1-01-1000', name: 'Mabini Deep Well' });
      r.section('Test history', 'Latest water quality results.', 'View all');
      r.list([
        { title: 'Routine monitoring', subtitle: 'SAFE · 2H AGO', body: 'pH 7.2 · Turbidity 2.1 NTU · Chlorine 0.55 mg/L', meta: 'Tested by Ana Reyes', icon: 'flask-outline', badge: 'Safe', badgeTone: 'safe' },
        { title: 'Routine monitoring', subtitle: 'SAFE · 14D AGO', body: 'pH 7.1 · Turbidity 2.8 NTU · Chlorine 0.48 mg/L', meta: 'Tested by Ana Reyes', icon: 'flask-outline', badge: 'Safe', badgeTone: 'safe' },
      ], { h: 100 });
    },
  },
  {
    id: 'shared-stations',
    file: 'S06_Refilling_Stations',
    title: 'Refilling stations',
    role: 'shared',
    header: { title: 'Refilling stations', subtitle: 'Stations, permits, inspections.', back: true },
    draw(r) {
      r.searchBar('Search station or operator');
      r.chips(['All', 'Compliant', 'For improvement', 'Non-compliant'], 'All');
      stationList(r, 4);
    },
  },
  {
    id: 'shared-station-detail',
    file: 'S07_Station_Detail',
    title: 'Station detail',
    role: 'shared',
    header: { title: 'Station detail', subtitle: 'ClearDrop Refilling · Purok 1', back: true },
    draw(r) {
      r.card(176, (x, y, w) => {
        r.add(r.rect(x + 16, y + 16, 64, 64, 18, r.c.safeSoft));
        r.add(r.icon('storefront-outline', x + 48, y + 48, 32, r.c.safe));
        r.add(r.badge('Compliant', x + w - 92, y + 16, 'safe'));
        r.add(r.text('ClearDrop Refilling', x + 16, y + 104, { size: 22, weight: 800, fill: r.c.ink, maxChars: 26 }));
        r.add(r.text('Purok 1 — Mabini · ₱18 / 5 gal', x + 16, y + 126, { size: 12, fill: r.c.muted }));
        r.add(r.text('Clean storage area. Latest water test passed.', x + 16, y + 150, { size: 12, fill: r.c.muted, maxChars: 42 }));
      });
      r.infoRows([
        { label: 'Operator', value: 'ClearDrop Water Services' },
        { label: 'Permit', value: 'Valid', tone: 'safe' },
        { label: 'Last inspection', value: '4 days ago' },
      ]);
      r.section('Inspection checklist');
      checklistCard(r, 'All items verified', [
        { label: 'Business permit is valid', ok: true },
        { label: 'Water source is safe', ok: true },
        { label: 'Storage area is clean', ok: true },
        { label: 'Staff hygiene is observed', ok: true },
        { label: 'Receipts are issued', ok: true },
        { label: 'Latest test is current', ok: true },
      ], { height: 286 });
      r.add(r.button(r.x, r.y, r.w, 'Start inspection', { icon: 'clipboard-outline' }));
    },
  },
  {
    id: 'shared-outages',
    file: 'S08_Outage_Board',
    title: 'Outage board',
    role: 'shared',
    header: { title: 'Outage board', subtitle: 'Scheduled and emergency cuts.', back: true },
    draw(r) {
      r.chips(['All', 'Ongoing', 'Upcoming', 'Restored'], 'All');
      r.card(156, (x, y, w) => {
        r.add(r.badge('Ongoing', x + 16, y + 16, 'caution'));
        r.add(r.text('Pump repair in Bonifacio', x + 16, y + 56, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('Purok 3 — Bonifacio · unscheduled', x + 16, y + 76, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        r.add(r.text('Low pressure or no water until 4:00 PM.', x + 16, y + 98, { size: 12, fill: r.c.muted, maxChars: 42 }));
        r.add(r.text('Started 2h ago · 14 still without water', x + 16, y + 118, { size: 10, weight: 700, fill: r.c.muted }));
        r.add(r.button(x + 16, y + 128, 160, 'Still no water', { variant: 'outline', h: 28, size: 10, icon: 'close-circle-outline' }));
      });
      r.card(140, (x, y, w) => {
        r.add(r.badge('Upcoming', x + 16, y + 16, 'water'));
        r.add(r.text('Mabini line flushing', x + 16, y + 56, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('Purok 1 — Mabini · scheduled · tomorrow 8–11 AM', x + 16, y + 76, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        r.add(r.text('Store water before 8:00 AM.', x + 16, y + 98, { size: 12, fill: r.c.muted }));
        r.add(r.button(x + 16, y + 110, 132, 'Set reminder', { variant: 'secondary', h: 28, size: 10, icon: 'notifications-outline' }));
      });
      r.notice({ title: 'Get outage alerts', body: 'Enable notifications to hear about interruptions in your purok.', tone: 'water', icon: 'notifications-outline' });
    },
  },
  {
    id: 'shared-sanitation',
    file: 'S09_Sanitation',
    title: 'Sanitation',
    role: 'shared',
    header: { title: 'Sanitation', subtitle: 'Surveys and purok scores.', back: true },
    draw(r) {
      r.card(150, (x, y, w) => {
        r.add(r.caption('Your purok score', x + 16, y + 24, r.c.muted));
        r.add(r.text('74', x + 16, y + 78, { size: 46, weight: 800, fill: r.c.caution, letterSpacing: -1 }));
        r.add(r.text('/100', x + 68, y + 78, { size: 16, weight: 700, fill: r.c.muted }));
        r.add(r.badge('For improvement', x + w - 128, y + 16, 'caution'));
        r.add(r.text('Purok 1 — Mabini · 46 households surveyed', x + 16, y + 104, { size: 12, fill: r.c.muted, maxChars: 40 }));
        r.add(r.rect(x + 16, y + 122, w - 32, 8, 999, r.c.lineSoft));
        r.add(r.rect(x + 16, y + 122, (w - 32) * 0.74, 8, 999, r.c.caution));
      });
      r.section('Purok scores', 'Latest survey per purok.');
      r.metricRows([
        { label: 'Purok 1 — Mabini', value: '74 / 100' },
        { label: 'Purok 2 — Rizal', value: '62 / 100', tone: 'danger' },
        { label: 'Purok 3 — Bonifacio', value: '88 / 100', tone: 'safe' },
        { label: 'Purok 4 — Del Pilar', value: '81 / 100', tone: 'safe' },
        { label: 'Purok 5 — Malinis', value: '69 / 100' },
      ]);
      r.section('Recent surveys', 'Household records and inspector notes.', 'View all');
      r.list([
        { title: 'Purok 1 household survey', subtitle: 'SCORE 74 · 2D AGO', body: 'Shared toilet · septic due soon · handwashing present', meta: 'Ana Reyes', icon: 'home-outline', badge: 'For improvement', badgeTone: 'caution' },
        { title: 'Purok 3 household survey', subtitle: 'SCORE 88 · 4D AGO', body: 'Sanitary toilet · septic OK · drainage clear', meta: 'Cita Lim', icon: 'home-outline', badge: 'Good', badgeTone: 'safe' },
      ], { h: 100 });
      r.add(r.button(r.x, r.y, r.w, 'Start sanitation survey', { icon: 'add-circle-outline' }));
    },
  },
  {
    id: 'shared-sanitation-survey',
    file: 'S10_Sanitation_Survey',
    title: 'Sanitation survey',
    role: 'shared',
    header: { title: 'Sanitation survey', subtitle: 'Purok 1 — Mabini · new record.', back: true },
    draw(r) {
      r.form(
        [
          { label: 'Household code', value: 'HH-P1-01', icon: 'home-outline', required: true },
          { label: 'Purok', type: 'chips', options: ['P1 · Mabini', 'P2 · Rizal', 'P3 · Bonifacio', 'P4 · Del Pilar', 'P5 · Malinis'], selected: 'P1 · Mabini' },
          { label: 'Toilet', type: 'chips', options: ['Sanitary', 'Shared', 'None'], selected: 'Shared' },
          { label: 'Septic tank', type: 'chips', options: ['OK', 'Due soon', 'Overdue'], selected: 'Due soon' },
          { label: 'Notes', placeholder: 'Add observations for the household.', multiline: true, value: 'Shared toilet, septic due for desludging.' },
          { label: 'Photo (optional)', type: 'chips', options: ['Add photo'], selected: '' },
        ],
        'Save survey',
        { icon: 'checkmark' },
      );
      r.notice({ title: 'Computed score: 74 / 100', body: 'For improvement. Schedule a follow-up with the household.', tone: 'caution', icon: 'analytics-outline' });
    },
  },
  {
    id: 'shared-health',
    file: 'S11_Health_Watch',
    title: 'Health watch',
    role: 'shared',
    header: { title: 'Health watch', subtitle: 'Cases in the last 14 days.', back: true },
    draw(r) {
      r.statTiles([
        { label: 'Total cases', value: 12, note: 'Last 14 days', icon: 'medkit-outline', tone: 'caution' },
        { label: 'High risk puroks', value: 1, note: 'Needs follow-up', icon: 'warning-outline', tone: 'danger' },
      ]);
      r.section('Cases by purok', 'Risk is based on case count and water status.');
      r.metricRows([
        { label: 'Purok 1 — Mabini', value: '2 cases · Watch', tone: 'safe' },
        { label: 'Purok 2 — Rizal', value: '5 cases · High', tone: 'danger' },
        { label: 'Purok 3 — Bonifacio', value: '1 case · Low', tone: 'safe' },
        { label: 'Purok 4 — Del Pilar', value: '2 cases · Watch' },
        { label: 'Purok 5 — Malinis', value: '2 cases · Watch' },
      ]);
      r.section('Recent cases', 'Symptoms reported by residents.', 'Log case');
      r.list([
        { title: 'Acute gastroenteritis', subtitle: 'PUROK 2 · 1D AGO', body: 'Two household members reported diarrhea.', meta: 'Referred to health center', icon: 'medkit-outline', badge: 'High', badgeTone: 'danger' },
        { title: 'Skin irritation', subtitle: 'PUROK 1 · 3D AGO', body: 'Reported after using the communal faucet.', meta: 'Monitoring', icon: 'medkit-outline', badge: 'Watch', badgeTone: 'caution' },
      ], { h: 100 });
      r.add(r.button(r.x, r.y, r.w, 'Log health case', { icon: 'add-circle-outline' }));
    },
  },
  {
    id: 'shared-advisories',
    file: 'S12_Advisories',
    title: 'Advisories',
    role: 'shared',
    header: { title: 'Advisories', subtitle: 'Barangay and purok notices.', back: true },
    draw(r) {
      r.card(62, (x, y, w) => {
        r.add(r.rect(x + 16, y + 14, 34, 34, 10, r.c.waterSoft));
        r.add(r.icon('megaphone-outline', x + 33, y + 31, 18, r.c.water));
        r.add(r.text('Publish a new advisory', x + 60, y + 28, { size: 12, weight: 700, fill: r.c.ink }));
        r.add(r.text('Admin only · reach every resident', x + 60, y + 44, { size: 11, fill: r.c.muted }));
        r.add(r.icon('chevron-forward', x + w - 16, y + 31, 16, r.c.faint));
      });
      r.chips(['Active', 'Archived'], 'Active');
      r.list([
        { title: 'Boil water notice — Purok 2', subtitle: 'CRITICAL · BOIL WATER · 6H AGO', body: 'Rizal Spring tested positive for bacteria.', meta: 'Purok 2 — Rizal', icon: 'warning', badge: 'Critical', badgeTone: 'danger' },
        { title: 'Water interruption — Purok 1', subtitle: 'WARNING · INTERRUPTION · 12H AGO', body: 'Mabini line flushing tomorrow, 8–11 AM.', meta: 'Purok 1 — Mabini', icon: 'megaphone-outline', badge: 'Warning', badgeTone: 'caution' },
        { title: 'Store water safely', subtitle: 'INFO · HEALTH TIP · 1D AGO', body: 'Keep water in a clean, covered container.', meta: 'Barangay-wide', icon: 'information-circle-outline', badge: 'Info', badgeTone: 'water' },
      ], { h: 108 });
    },
  },
  {
    id: 'shared-sync',
    file: 'S13_Sync_Center',
    title: 'Sync center',
    role: 'shared',
    header: { title: 'Sync center', subtitle: 'Offline queue and connection.', back: true },
    draw(r) {
      r.card(124, (x, y, w) => {
        r.add(r.rect(x + 16, y + 16, 48, 48, 15, r.c.safeSoft));
        r.add(r.icon('cloud-done-outline', x + 40, y + 40, 24, r.c.safe));
        r.add(r.text('You are online', x + 76, y + 34, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('Last synced just now · 0 items waiting', x + 76, y + 53, { size: 12, fill: r.c.muted }));
        r.add(r.badge('Up to date', x + w - 92, y + 16, 'safe'));
        r.add(r.text('Changes are saved on this device first.', x + 16, y + 92, { size: 12, fill: r.c.muted }));
        r.add(r.text('Automatic sync is on', x + 16, y + 110, { size: 11, weight: 700, fill: r.c.safe }));
      });
      r.section('Offline queue', 'Items waiting to sync.');
      r.list([
        { title: 'Water rating · Purok 1', subtitle: 'QUEUED 2 MIN AGO', body: 'Clear · no note', meta: 'Will sync automatically', icon: 'pulse-outline', badge: 'Queued', badgeTone: 'caution' },
        { title: 'Source test · WS-P5-02', subtitle: 'QUEUED 8 MIN AGO', body: 'pH 7.0 · Turbidity 3.2 NTU', meta: 'Will sync automatically', icon: 'flask-outline', badge: 'Queued', badgeTone: 'caution' },
      ], { h: 96 });
      r.add(r.button(r.x, r.y, r.w, 'Sync now', { icon: 'sync-outline' }));
      r.notice({ title: 'Offline-first', body: 'Reports, ratings, and tests are queued and sent when the connection returns.', tone: 'water', icon: 'cloud-offline-outline' });
    },
  },
  {
    id: 'shared-purok-map',
    file: 'S14_Purok_Map',
    title: 'Purok map',
    role: 'shared',
    header: { title: 'Purok map', subtitle: 'Sources, stations, and alerts.', back: true },
    draw(r) {
      r.mapCard({ height: 330, selected: 'P1' });
      r.card(128, (x, y, w) => {
        r.add(r.caption('Selected purok', x + 16, y + 22, r.c.muted));
        r.add(r.text('Purok 1 — Mabini', x + 16, y + 47, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('312 residents · 78 households · 2 sources · 1 station', x + 16, y + 67, { size: 11, weight: 700, fill: r.c.muted, maxChars: 54 }));
        r.add(r.badge('Mostly clear', x + w - 106, y + 14, 'safe'));
        r.add(r.text('1 advisory · 0 outages', x + 16, y + 90, { size: 11, fill: r.c.muted }));
        r.add(r.button(x + 16, y + 96, 132, 'View purok', { variant: 'secondary', h: 28, size: 10, icon: 'arrow-forward' }));
      });
      r.section('Sources in this purok');
      sourceList(r, 2);
    },
  },
  {
    id: 'shared-admin-settings',
    file: 'S15_Admin_Settings',
    title: 'Barangay settings',
    role: 'shared',
    header: { title: 'Barangay settings', subtitle: 'Identity, thresholds, alerts.', back: true },
    draw(r) {
      r.form(
        [
          { label: 'Barangay name', value: 'Barangay San Isidro', icon: 'business-outline' },
          { label: 'City / municipality', value: 'San Isidro', icon: 'location-outline' },
          { label: 'Barangay captain', value: 'Hon. Ramon Flores', icon: 'person-outline' },
          { label: 'SMS number', value: '0917 000 0000', icon: 'call-outline' },
          { label: 'pH minimum', value: '6.5', icon: 'flask-outline' },
          { label: 'Turbidity maximum (NTU)', value: '5.0', icon: 'water-outline' },
          { label: 'Chlorine minimum (mg/L)', value: '0.3', icon: 'flask-outline' },
        ],
        'Save settings',
        { icon: 'save-outline' },
      );
      r.section('Notifications');
      r.card(130, (x, y, w) => {
        settingSwitch(r, x, y, w, 'Critical advisories', 'Notify all residents', true);
        r.add(`<line x1="${x + 58}" y1="${y + 58}" x2="${x + w - 14}" y2="${y + 58}" stroke="${r.c.lineSoft}"/>`);
        settingSwitch(r, x + 0, y + 64, w, 'Outage updates', 'Notify affected puroks', true);
      });
    },
  },
  {
    id: 'shared-source-test',
    file: 'S16_Source_Test',
    title: 'Source test',
    role: 'shared',
    header: { title: 'Source test', subtitle: 'WS-P2-01 · Rizal Spring', back: true },
    draw(r) {
      r.card(118, (x, y, w) => {
        r.add(r.rect(x + 16, y + 16, 52, 52, 15, r.c.dangerSoft));
        r.add(r.icon('flask-outline', x + 42, y + 42, 24, r.c.danger));
        r.add(r.text('Rizal Spring', x + 80, y + 34, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('WS-P2-01 · Spring · Purok 2 — Rizal', x + 80, y + 53, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        r.add(r.badge('Unsafe', x + w - 66, y + 16, 'danger'));
        r.add(r.text('Last test: 4h ago · Boil-water advisory is active.', x + 16, y + 92, { size: 12, fill: r.c.muted }));
      });
      r.form(
        [
          { label: 'pH', value: '6.1', icon: 'flask-outline' },
          { label: 'Turbidity (NTU)', value: '9.4', icon: 'water-outline' },
          { label: 'Chlorine (mg/L)', value: '0.08', icon: 'flask-outline' },
          { label: 'Temperature (°C)', value: '27.4', icon: 'thermometer-outline' },
          { label: 'Bacteria', type: 'chips', options: ['Negative', 'Inconclusive', 'Positive'], selected: 'Positive' },
          { label: 'Remarks', placeholder: 'Add field notes.', multiline: true, value: 'Do not drink without boiling. Follow the advisory.' },
        ],
        'Save test result',
        { icon: 'save-outline' },
      );
      r.notice({ title: 'Computed status: Unsafe', body: 'pH and turbidity are outside the safe range. Keep the advisory active.', tone: 'danger', icon: 'warning' });
    },
  },
  {
    id: 'shared-station-inspect',
    file: 'S17_Station_Inspection',
    title: 'Station inspection',
    role: 'shared',
    header: { title: 'Station inspection', subtitle: 'ClearDrop Refilling · Purok 1', back: true },
    draw(r) {
      r.card(108, (x, y, w) => {
        r.add(r.rect(x + 16, y + 16, 52, 52, 15, r.c.safeSoft));
        r.add(r.icon('storefront-outline', x + 42, y + 42, 24, r.c.safe));
        r.add(r.text('ClearDrop Refilling', x + 80, y + 34, { size: 17, weight: 700, fill: r.c.ink }));
        r.add(r.text('Purok 1 — Mabini · ₱18 / 5 gal', x + 80, y + 53, { size: 11, weight: 700, fill: r.c.muted, letterSpacing: 0.3 }));
        r.add(r.badge('Compliant', x + w - 92, y + 16, 'safe'));
        r.add(r.text('Last inspected 4 days ago by Ana Reyes.', x + 16, y + 92, { size: 12, fill: r.c.muted }));
      });
      checklistCard(r, 'Inspection checklist', [
        { label: 'Business permit is valid', ok: true },
        { label: 'Water source is safe', ok: true },
        { label: 'Storage area is clean', ok: true },
        { label: 'Staff hygiene is observed', ok: true },
        { label: 'Receipts are issued', ok: true },
        { label: 'Latest test is current', ok: true },
      ], { height: 286 });
      r.form(
        [
          { label: 'Notes', placeholder: 'Add inspection notes.', multiline: true, value: 'Clean storage area. Latest water test passed.' },
          { label: 'Photo (optional)', type: 'chips', options: ['Add photo'], selected: '' },
        ],
        'Save inspection',
        { icon: 'checkmark' },
      );
    },
  },
];
