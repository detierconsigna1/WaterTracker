import fs from 'node:fs';

export const W = 390;
export const H = 844;
export const PAD = 16;
export const CW = W - PAD * 2;

export const light = {
  bg: '#F5F8FB',
  paper: '#FFFFFF',
  card: '#FFFFFF',
  ink: '#0F1F2E',
  text: '#334E68',
  muted: '#627D98',
  faint: '#829AB1',
  line: '#D9E2EC',
  lineSoft: '#EDF2F7',
  water: '#0288D1',
  waterDark: '#01579B',
  waterSoft: '#E6F4FB',
  waterTint: '#F1F9FE',
  safe: '#2E7D32',
  safeSoft: '#E8F5E9',
  caution: '#B26A00',
  cautionSoft: '#FFF4E5',
  danger: '#C62828',
  dangerSoft: '#FDECEA',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15,31,46,0.48)',
  shadow: 'rgba(15,31,46,0.10)',
};

export const dark = {
  bg: '#081826',
  paper: '#0F2436',
  card: '#0F2436',
  ink: '#EAF3FA',
  text: '#CFE0EC',
  muted: '#9FB6C9',
  faint: '#7E99AD',
  line: '#1E3A4F',
  lineSoft: '#163044',
  water: '#4FC3F7',
  waterDark: '#81D4FA',
  waterSoft: '#10364A',
  waterTint: '#0B2A3C',
  safe: '#81C784',
  safeSoft: '#123A22',
  caution: '#FFB74D',
  cautionSoft: '#3A2A10',
  danger: '#EF9A9A',
  dangerSoft: '#3A1717',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.65)',
  shadow: 'rgba(0,0,0,0.35)',
};

export const wire = {
  bg: '#F7F8FA',
  paper: '#FFFFFF',
  card: '#FFFFFF',
  ink: '#3B424A',
  text: '#59626C',
  muted: '#858F99',
  faint: '#AEB6BF',
  line: '#C9D0D8',
  lineSoft: '#EDF0F3',
  water: '#87929D',
  waterDark: '#59626C',
  waterSoft: '#EEF1F4',
  waterTint: '#F7F8FA',
  safe: '#7C8792',
  safeSoft: '#EEF1F4',
  caution: '#7C8792',
  cautionSoft: '#F1F3F5',
  danger: '#7C8792',
  dangerSoft: '#F1F3F5',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.3)',
  shadow: 'transparent',
};

export const TYPOGRAPHY = [
  { name: 'h1', size: 28, line: 34, weight: 800, letterSpacing: -0.4 },
  { name: 'h2', size: 22, line: 28, weight: 800, letterSpacing: -0.2 },
  { name: 'h3', size: 17, line: 23, weight: 700, letterSpacing: 0 },
  { name: 'body', size: 15, line: 22, weight: 400, letterSpacing: 0 },
  { name: 'small', size: 13, line: 19, weight: 400, letterSpacing: 0 },
  { name: 'caption', size: 11, line: 16, weight: 700, letterSpacing: 0.5, uppercase: true },
  { name: 'label', size: 12, line: 17, weight: 700, letterSpacing: 0 },
  { name: 'mono', size: 13, line: 19, weight: 600, letterSpacing: 0, mono: true },
];

export const SPACING = [2, 4, 6, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 38, 40, 44, 52, 60];
export const RADII = [9, 10, 11, 12, 13, 16, 20, 22, 28, 999];

export const FONT_STACK = 'Inter, SF Pro Text, Roboto, sans-serif';
export const FONT_MONO = 'Menlo, Consolas, monospace';

export function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function wrapText(value, maxChars) {
  const words = String(value ?? '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function truncate(value, maxChars) {
  const text = String(value ?? '');
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

export function chunk(items, size) {
  const rows = [];
  for (let index = 0; index < items.length; index += size) rows.push(items.slice(index, index + size));
  return rows;
}

export function loadGlyphs(glyphPath) {
  return JSON.parse(fs.readFileSync(glyphPath, 'utf8'));
}

let ICON_PATHS = null;

export function setIconPaths(paths) {
  ICON_PATHS = paths;
}

function glyphCode(glyphs, name) {
  const fallback = glyphs['help-circle-outline'] ?? 61736;
  return (glyphs[name] ?? fallback).toString(16);
}

export function iconSvg(glyphs, name, x, y, size, fill) {
  const vector = ICON_PATHS?.[name];
  if (vector) {
    const scale = size / 24;
    const tx = x - vector.cx * scale;
    const ty = y - vector.cy * scale;
    return `<g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(4)})"><path d="${vector.d}" fill="${fill}"/></g>`;
  }
  return `<text x="${x}" y="${y}" font-family="Ionicons" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central">&#x${glyphCode(glyphs, name)};</text>`;
}

export function brandMark(glyphs, colors, x, y, size = 36, withWordmark = false) {
  const radius = size * 0.3;
  const parts = [
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" fill="${colors.water}"/>`,
    iconSvg(glyphs, 'water', x + size / 2, y + size / 2, size * 0.58, colors.white),
  ];
  if (withWordmark) {
    parts.push(`<text x="${x + size + 10}" y="${y + size * 0.38}" font-family="${FONT_STACK}" font-size="17" font-weight="700" fill="${colors.ink}">WaterTrack</text>`);
    parts.push(`<text x="${x + size + 10}" y="${y + size * 0.38 + 15}" font-family="${FONT_STACK}" font-size="11" font-weight="700" letter-spacing="0.5" fill="${colors.muted}">SAN ISIDRO</text>`);
  }
  return parts.join('');
}

export function avatarSvg(colors, name, x, y, size = 36) {
  const parts = String(name ?? '?').trim().split(/\s+/).filter(Boolean);
  const initials = parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return [
    `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" fill="${colors.waterSoft}" stroke="${colors.water}" stroke-width="1"/>`,
    `<text x="${x + size / 2}" y="${y + size / 2 + 1}" font-family="${FONT_STACK}" font-size="${Math.max(10, size * 0.32)}" font-weight="700" fill="${colors.waterDark}" text-anchor="middle" dominant-baseline="central">${escapeXml(initials)}</text>`,
  ].join('');
}

export function statusBarSvg(colors, glyphs, tint) {
  const color = tint ?? colors.ink;
  return [
    `<text x="24" y="30" font-family="${FONT_STACK}" font-size="13" font-weight="700" fill="${color}">9:41</text>`,
    iconSvg(glyphs, 'cellular', 314, 25, 14, color),
    iconSvg(glyphs, 'wifi', 336, 25, 14, color),
    iconSvg(glyphs, 'battery-full', 359, 25, 16, color),
  ].join('');
}

export function headerSvg(colors, glyphs, options = {}) {
  const { title = '', subtitle = '', back = false, showBrand = true, unread = 3, right = null, user = 'Maria Santos' } = options;
  const parts = [
    `<rect x="0" y="47" width="${W}" height="64" fill="${colors.paper}"/>`,
    `<line x1="0" y1="111" x2="${W}" y2="111" stroke="${colors.line}" stroke-width="1"/>`,
  ];
  if (back) {
    parts.push(`<rect x="16" y="59" width="38" height="38" rx="12" fill="${colors.lineSoft}"/>`);
    parts.push(iconSvg(glyphs, 'chevron-back', 35, 78, 22, colors.ink));
  } else if (showBrand) {
    parts.push(brandMark(glyphs, colors, 16, 60, 36));
  }
  const titleX = back ? 66 : showBrand ? 62 : 16;
  parts.push(`<text x="${titleX}" y="78" font-family="${FONT_STACK}" font-size="17" font-weight="700" letter-spacing="-0.2" fill="${colors.ink}">${escapeXml(truncate(title, back ? 25 : 24))}</text>`);
  if (subtitle) {
    parts.push(`<text x="${titleX}" y="95" font-family="${FONT_STACK}" font-size="13" fill="${colors.muted}">${escapeXml(truncate(subtitle, back ? 34 : 33))}</text>`);
  }
  if (right === 'addStaff') {
    parts.push(`<rect x="264" y="60" width="110" height="36" rx="12" fill="${colors.water}"/>`);
    parts.push(iconSvg(glyphs, 'person-add-outline', 278, 78, 16, colors.white));
    parts.push(`<text x="292" y="83" font-family="${FONT_STACK}" font-size="13" font-weight="700" fill="${colors.white}">Add staff</text>`);
  } else if (right === 'avatar') {
    parts.push(avatarSvg(colors, user, 346, 60, 36));
  } else {
    parts.push(`<rect x="300" y="59" width="38" height="38" rx="12" fill="${colors.lineSoft}"/>`);
    parts.push(iconSvg(glyphs, 'notifications-outline', 319, 78, 20, colors.ink));
    if (unread > 0) {
      parts.push(`<circle cx="334" cy="60" r="8.5" fill="${colors.danger}" stroke="${colors.white}" stroke-width="2"/>`);
      parts.push(`<text x="334" y="64" font-family="${FONT_STACK}" font-size="9" font-weight="700" fill="${colors.white}" text-anchor="middle">${unread > 9 ? '9+' : unread}</text>`);
    }
    parts.push(avatarSvg(colors, user, 346, 60, 36));
  }
  return parts.join('');
}

const TABS = {
  resident: [
    ['home', 'home-outline', 'Home'],
    ['explore', 'search-outline', 'Explore'],
    ['my-reports', 'document-text-outline', 'My Reports'],
    ['report', 'add-circle-outline', 'Report'],
    ['profile', 'person-outline', 'Profile'],
  ],
  bhw: [
    ['home', 'home-outline', 'Home'],
    ['explore', 'search-outline', 'Explore'],
    ['tasks', 'clipboard-outline', 'Tasks'],
    ['scan', 'qr-code-outline', 'Scan'],
    ['profile', 'person-outline', 'Profile'],
  ],
  admin: [
    ['overview', 'grid-outline', 'Overview'],
    ['explore', 'search-outline', 'Explore'],
    ['incidents', 'alert-circle-outline', 'Incidents'],
    ['reports', 'bar-chart-outline', 'Reports'],
    ['users', 'people-outline', 'Users'],
    ['more', 'menu-outline', 'More'],
  ],
};

export function tabBarSvg(colors, glyphs, role, active) {
  const tabs = TABS[role] ?? TABS.resident;
  const parts = [
    `<rect x="0" y="761" width="${W}" height="83" fill="${colors.paper}"/>`,
    `<line x1="0" y1="761" x2="${W}" y2="761" stroke="${colors.line}" stroke-width="1"/>`,
  ];
  const columnWidth = W / tabs.length;
  const labelSize = tabs.length > 5 ? 9 : 10;
  tabs.forEach(([key, iconName, label], index) => {
    const cx = index * columnWidth + columnWidth / 2;
    const selected = key === active;
    const color = selected ? colors.water : colors.muted;
    parts.push(iconSvg(glyphs, selected ? iconName.replace('-outline', '') : iconName, cx, 785, 22, color));
    parts.push(`<text x="${cx}" y="809" font-family="${FONT_STACK}" font-size="${labelSize}" font-weight="600" fill="${color}" text-anchor="middle">${label}</text>`);
  });
  parts.push(`<rect x="137" y="833" width="116" height="5" rx="2.5" fill="${colors.ink}" opacity="0.75"/>`);
  return parts.join('');
}

export class Renderer {
  constructor(colors, glyphs, options = {}) {
    this.c = colors;
    this.glyphs = glyphs;
    this.wire = Boolean(options.wire);
    this.x = PAD;
    this.w = CW;
    this.y = options.y ?? 127;
    this.maxY = options.maxY ?? 745;
    this.parts = [];
  }

  add(svg) {
    this.parts.push(svg);
    return this;
  }

  gap(amount = 16) {
    this.y += amount;
    return this;
  }

  text(value, x, y, options = {}) {
    const {
      size = 15,
      weight = 400,
      fill = this.c.text,
      anchor = 'start',
      lh = size * 1.45,
      maxChars = null,
      maxLines = null,
      letterSpacing = 0,
      mono = false,
      opacity = 1,
    } = options;
    let lines = maxChars ? wrapText(value, maxChars) : [String(value ?? '')];
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[lines.length - 1] = truncate(lines[lines.length - 1], Math.max(4, (maxChars ?? 40) - 1));
    }
    return lines
      .map(
        (line, index) =>
          `<text x="${x}" y="${y + index * lh}" font-family="${mono ? FONT_MONO : FONT_STACK}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${letterSpacing}" opacity="${opacity}">${escapeXml(line)}</text>`,
      )
      .join('');
  }

  caption(value, x, y, fill = this.c.muted) {
    return this.text(String(value).toUpperCase(), x, y, { size: 11, weight: 700, fill, letterSpacing: 0.5 });
  }

  icon(name, x, y, size, fill) {
    return iconSvg(this.glyphs, name, x, y, size, fill);
  }

  rect(x, y, w, h, r, fill, stroke = 'none', strokeWidth = 1, opacity = 1) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
  }

  card(height, draw, options = {}) {
    const { fill = this.c.card, stroke = this.c.line, radius = 16, gap = 16, shadow = !this.wire } = options;
    const x = this.x;
    const y = this.y;
    const w = this.w;
    this.add(
      `<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1"${shadow ? ' filter="url(#cardShadow)"' : ''}/>`,
    );
    draw?.(x, y, w, height);
    this.y += height + gap;
    return this;
  }

  section(title, subtitle, action) {
    const y = this.y;
    this.add(this.text(title, this.x, y + 17, { size: 17, weight: 700, fill: this.c.ink }));
    if (subtitle) this.add(this.text(subtitle, this.x, y + 37, { size: 13, fill: this.c.muted, maxChars: 44 }));
    if (action) this.add(this.text(action, this.x + this.w, y + 17, { size: 12, weight: 700, fill: this.c.water, anchor: 'end' }));
    this.y += (subtitle ? 50 : 34) + 14;
    return this;
  }

  badge(label, x, y, tone = 'neutral') {
    const map = {
      safe: [this.c.safeSoft, this.c.safe],
      caution: [this.c.cautionSoft, this.c.caution],
      danger: [this.c.dangerSoft, this.c.danger],
      water: [this.c.waterSoft, this.c.waterDark],
      neutral: [this.c.lineSoft, this.c.muted],
    };
    const [bg, fg] = map[tone] ?? map.neutral;
    const width = Math.max(42, String(label).length * 6.2 + 16);
    return [
      this.rect(x, y, width, 22, 999, bg),
      this.text(String(label).toUpperCase(), x + width / 2, y + 15, { size: 10, weight: 700, fill: fg, anchor: 'middle', letterSpacing: 0.4 }),
    ].join('');
  }

  button(x, y, w, title, options = {}) {
    const { variant = 'primary', h = 46, icon = null, iconRight = null, size = 14 } = options;
    const palette = {
      primary: [this.c.water, this.c.white, this.c.water],
      secondary: [this.c.waterSoft, this.c.waterDark, this.c.waterSoft],
      outline: ['transparent', this.c.ink, this.c.line],
      ghost: ['transparent', this.c.waterDark, 'transparent'],
      danger: [this.c.danger, this.c.white, this.c.danger],
      success: [this.c.safe, this.c.white, this.c.safe],
    }[variant] ?? [this.c.water, this.c.white, this.c.water];
    const [bg, fg, border] = palette;
    const parts = [this.rect(x, y, w, h, 12, bg, border, 1)];
    let textX = x + w / 2;
    if (icon) {
      parts.push(this.icon(icon, x + 18, y + h / 2, size + 2, fg));
      textX += 10;
    }
    if (iconRight) {
      parts.push(this.icon(iconRight, x + w - 18, y + h / 2, size + 2, fg));
      textX -= 10;
    }
    parts.push(this.text(title, textX, y + h / 2 + 4.5, { size, weight: 700, fill: fg, anchor: 'middle' }));
    return parts.join('');
  }

  input(label, value, x, y, w, options = {}) {
    const { icon = null, placeholder = false, h = 46, required = false, multiline = false, hint = null } = options;
    const parts = [];
    if (label) {
      parts.push(this.text(label, x, y + 10, { size: 12, weight: 700, fill: this.c.ink }));
      if (required) parts.push(this.text('REQUIRED', x + w, y + 10, { size: 9, weight: 700, fill: this.c.danger, anchor: 'end', letterSpacing: 0.4 }));
    }
    const fieldY = y + (label ? 18 : 0);
    parts.push(this.rect(x, fieldY, w, h, 12, this.c.paper, this.c.line));
    if (icon) parts.push(this.icon(icon, x + 22, fieldY + h / 2, 18, this.c.muted));
    const textX = icon ? x + 40 : x + 12;
    parts.push(
      this.text(value || (placeholder ? 'Placeholder' : ''), textX, fieldY + (multiline ? 26 : h / 2 + 5), {
        size: 15,
        fill: value ? this.c.ink : this.c.faint,
        maxChars: multiline ? 40 : 34,
      }),
    );
    if (hint) parts.push(this.text(hint, x, fieldY + h + 18, { size: 13, fill: this.c.muted, maxChars: 46 }));
    return parts.join('');
  }

  chips(options, selected, x = this.x, y = this.y, options2 = {}) {
    const { h = 34, gap = 7, maxWidth = this.w } = options2;
    let cursorX = x;
    let cursorY = y;
    const parts = [];
    options.forEach((label) => {
      const width = Math.max(54, String(label).length * 6.6 + 24);
      if (cursorX + width > x + maxWidth) {
        cursorX = x;
        cursorY += h + gap;
      }
      const active = label === selected;
      parts.push(this.rect(cursorX, cursorY, width, h, 999, active ? this.c.water : this.c.paper, active ? this.c.water : this.c.line));
      parts.push(this.text(label, cursorX + width / 2, cursorY + 21, { size: 12, weight: 700, fill: active ? this.c.white : this.c.muted, anchor: 'middle' }));
      cursorX += width + gap;
    });
    this.add(parts.join(''));
    this.y = Math.max(this.y, cursorY + h + 16);
    return this;
  }

  statStrip(items, options = {}) {
    const gap = 8;
    const tileW = (this.w - gap * (items.length - 1)) / items.length;
    const tileH = options.h ?? 64;
    items.forEach((item, index) => {
      const x = this.x + index * (tileW + gap);
      const y = this.y;
      const tone = item.tone ?? 'water';
      const valueColor = tone === 'danger' ? this.c.danger : tone === 'caution' ? this.c.caution : tone === 'safe' ? this.c.safe : this.c.ink;
      const valueSize = items.length > 3 ? 20 : 23;
      this.add(this.rect(x, y, tileW, tileH, 14, this.c.card, this.c.line));
      this.add(this.text(String(item.value), x + 12, y + 31, { size: valueSize, weight: 800, fill: valueColor, letterSpacing: -0.3 }));
      this.add(this.text(String(item.label).toUpperCase(), x + 12, y + 49, { size: 9, weight: 700, fill: this.c.muted, letterSpacing: 0.35, maxChars: 16, maxLines: 1 }));
      if (item.note) this.add(this.text(item.note, x + 12, y + 61, { size: 9, fill: this.c.faint, maxChars: 18, maxLines: 1 }));
      if (item.icon) {
        this.add(this.rect(x + tileW - 33, y + 10, 23, 23, 8, this.c.waterSoft));
        this.add(this.icon(item.icon, x + tileW - 21.5, y + 21.5, 14, this.c.water));
      }
    });
    this.y += tileH + (options.gap ?? 12);
    return this;
  }

  statTiles(items, options = {}) {
    const gap = 9;
    const tileW = (this.w - gap) / 2;
    const tileH = options.h ?? 112;
    const rows = chunk(items, 2);
    rows.forEach((row, rowIndex) => {
      row.forEach((item, colIndex) => {
        const x = this.x + colIndex * (tileW + gap);
        const y = this.y + rowIndex * (tileH + gap);
        const palette = {
          water: [this.c.waterSoft, this.c.waterDark],
          safe: [this.c.safeSoft, this.c.safe],
          caution: [this.c.cautionSoft, this.c.caution],
          danger: [this.c.dangerSoft, this.c.danger],
        }[item.tone ?? 'water'];
        this.add(this.rect(x, y, tileW, tileH, 16, this.c.card, this.c.line));
        this.add(this.text(String(item.label).toUpperCase(), x + 13, y + 22, {
          size: 10,
          weight: 700,
          fill: this.c.muted,
          letterSpacing: 0.4,
          maxChars: 19,
          maxLines: 1,
        }));
        this.add(this.text(String(item.value), x + 13, y + 56, { size: 27, weight: 800, fill: this.c.ink, letterSpacing: -0.4 }));
        this.add(this.text(item.note ?? '', x + 13, y + 78, { size: 11, fill: this.c.muted, maxChars: 24, maxLines: 2, lh: 14 }));
        if (item.icon) {
          this.add(this.rect(x + tileW - 41, y + 13, 28, 28, 9, palette[0]));
          this.add(this.icon(item.icon, x + tileW - 27, y + 27, 16, palette[1]));
        }
      });
    });
    this.y += rows.length * tileH + Math.max(0, rows.length - 1) * gap + 16;
    return this;
  }

  advisory({ title, body, badge = 'Critical', tone = 'danger', footer = 'BOIL WATER · 6H AGO', action = 'View advisory' }) {
    const bg = tone === 'danger' ? this.c.dangerSoft : tone === 'caution' ? this.c.cautionSoft : this.c.waterTint;
    const border = tone === 'danger' ? this.c.danger : tone === 'caution' ? this.c.caution : this.c.water;
    const fg = tone === 'danger' ? this.c.danger : tone === 'caution' ? this.c.caution : this.c.waterDark;
    const h = 120;
    this.card(
      h,
      (x, y, w) => {
        this.add(this.icon(tone === 'danger' ? 'warning' : 'megaphone-outline', x + 26, y + 26, 18, fg));
        this.add(this.text(title, x + 42, y + 22, { size: 12, weight: 700, fill: fg, maxChars: 24, maxLines: 2, lh: 16 }));
        this.add(this.badge(badge, x + w - 24 - Math.max(42, badge.length * 6.2 + 16), y + 12, tone));
        this.add(this.text(body, x + 14, y + 58, { size: 13, fill: this.c.muted, maxChars: 44, maxLines: 2, lh: 18 }));
        this.add(this.text(footer, x + 14, y + 104, { size: 11, weight: 700, fill: this.c.muted, letterSpacing: 0.4 }));
        this.add(this.text(action, x + w - 14, y + 104, { size: 12, weight: 700, fill: fg, anchor: 'end' }));
      },
      { fill: bg, stroke: border },
    );
    return this;
  }

  hero({ kicker, title, subtitle, icon = 'shield-checkmark-outline', tone = 'ink', stats = [], actions = [] }) {
    const statsHeight = stats.length ? 67 : 0;
    const actionsHeight = actions.length ? 52 : 0;
    const h = 112 + statsHeight + actionsHeight;
    const fill = tone === 'ink' ? this.c.ink : this.c.water;
    const fg = this.c.white;
    this.card(
      h,
      (x, y, w) => {
        this.add(this.caption(kicker, x + 16, y + 25, fg));
        this.add(this.text(title, x + 16, y + 53, { size: 22, weight: 800, fill: fg, maxChars: 24 }));
        this.add(this.text(subtitle, x + 16, y + 76, { size: 13, fill: fg, maxChars: 34, maxLines: 2, lh: 18, opacity: 0.82 }));
        this.add(this.rect(x + w - 68, y + 18, 52, 52, 16, 'rgba(255,255,255,0.14)'));
        this.add(this.icon(icon, x + w - 42, y + 44, 28, fg));
        if (stats.length) {
          const sy = y + 96;
          const statW = w / stats.length;
          stats.forEach((stat, index) => {
            const cx = x + statW * index + statW / 2;
            this.add(this.text(String(stat.value), cx, sy + 22, { size: 22, weight: 800, fill: fg, anchor: 'middle' }));
            this.add(this.text(stat.label.toUpperCase(), cx, sy + 43, { size: 9, weight: 700, fill: fg, anchor: 'middle', opacity: 0.72, letterSpacing: 0.4 }));
            if (index > 0) this.add(`<line x1="${x + statW * index}" y1="${sy + 8}" x2="${x + statW * index}" y2="${sy + 46}" stroke="${this.c.white}" stroke-width="1" opacity="0.16"/>`);
          });
        }
        if (actions.length) {
          const ay = y + h - 46;
          let ax = x + 16;
          actions.forEach((action) => {
            const width = action.width ?? 150;
            this.add(this.button(ax, ay, width, action.title, { variant: 'secondary', h: 34, size: 12, icon: action.icon }));
            ax += width + 8;
          });
        }
      },
      { fill, stroke: fill },
    );
    return this;
  }

  pulseCard({ score = 78, total = 41, noSupply = 2, selected = 'Clear', compact = false }) {
    const h = compact ? 230 : 292;
    this.card(
      h,
      (x, y, w) => {
        this.add(this.caption('Purok pulse', x + 16, y + 25, this.c.water));
        this.add(this.text('How is your water today?', x + 16, y + 52, { size: 22, weight: 800, fill: this.c.ink }));
        this.add(this.text('One tap helps the barangay spot problems early.', x + 16, y + 72, { size: 13, fill: this.c.muted }));
        this.add(this.badge('Good', x + w - 70, y + 17, 'safe'));
        const statsY = y + 92;
        const labels = [
          [String(score) + '%', 'CLEAR TODAY'],
          [String(total), 'RESPONSES'],
          [String(noSupply), 'NO WATER'],
        ];
        labels.forEach(([value, label], index) => {
          const cx = x + 16 + index * 112;
          this.add(this.text(value, cx, statsY + 20, { size: 22, weight: 800, fill: index === 2 && noSupply ? this.c.danger : this.c.ink }));
          this.add(this.text(label, cx, statsY + 38, { size: 9, weight: 700, fill: this.c.muted, letterSpacing: 0.4 }));
          if (index > 0) this.add(`<line x1="${cx - 10}" y1="${statsY + 2}" x2="${cx - 10}" y2="${statsY + 42}" stroke="${this.c.line}"/>`);
        });
        this.add(this.rect(x + 16, y + 142, w - 32, 8, 999, this.c.lineSoft));
        this.add(this.rect(x + 16, y + 142, (w - 32) * (score / 100), 8, 999, this.c.safe));
        const options = [
          ['water-outline', 'Clear', 'Good', 'safe'],
          ['cloudy-outline', 'Cloudy', 'Slight', 'caution'],
          ['thumbs-down-outline', 'Bad taste / smell', 'Poor', 'danger'],
          ['close-circle-outline', 'No supply', 'None', 'water'],
        ];
        const gridY = y + 170;
        const tileW = (w - 42) / 2;
        options.forEach(([iconName, label, help, tone], index) => {
          const col = index % 2;
          const row = Math.floor(index / 2);
          const tx = x + 16 + col * (tileW + 10);
          const ty = gridY + row * 52;
          const toneColor = { safe: this.c.safe, caution: this.c.caution, danger: this.c.danger, water: this.c.water }[tone];
          const active = label === selected;
          this.add(this.rect(tx, ty, tileW, 44, 11, active ? `${toneColor}18` : this.c.paper, active ? toneColor : this.c.line));
          this.add(this.rect(tx + 10, ty + 8, 28, 28, 9, active ? toneColor : this.c.lineSoft));
          this.add(this.icon(iconName, tx + 24, ty + 22, 16, active ? this.c.white : toneColor));
          this.add(this.text(label, tx + 46, ty + 20, { size: 12, weight: 700, fill: this.c.ink, maxChars: 18 }));
          this.add(this.text(help, tx + 46, ty + 35, { size: 10, weight: 700, fill: this.c.muted, letterSpacing: 0.3 }));
          if (active) this.add(this.icon('checkmark', tx + tileW - 14, ty + 14, 11, this.c.white));
        });
        if (!compact) {
          this.add(this.text('You rated today: Clear', x + 16, y + h - 21, { size: 13, fill: this.c.safe }));
          this.add(this.text('Add note or photo', x + w - 16, y + h - 21, { size: 12, weight: 700, fill: this.c.waterDark, anchor: 'end' }));
        }
      },
    );
    return this;
  }

  quickGrid(items, options = {}) {
    const gap = 8;
    const tileW = (this.w - gap) / 2;
    const tileH = options.h ?? 56;
    const rows = chunk(items, 2);
    rows.forEach((row, rowIndex) => {
      row.forEach((item, colIndex) => {
        const x = this.x + colIndex * (tileW + gap);
        const y = this.y + rowIndex * (tileH + gap);
        this.add(this.rect(x, y, tileW, tileH, 13, this.c.paper, this.c.line));
        this.add(this.rect(x + 10, y + 11, 34, 34, 10, this.c.waterSoft));
        this.add(this.icon(item.icon, x + 27, y + 28, 18, this.c.water));
        this.add(this.text(item.label, x + 52, y + 25, { size: 12, weight: 700, fill: this.c.ink, maxChars: 18 }));
        this.add(this.text(item.note ?? '', x + 52, y + 40, { size: 9, weight: 700, fill: this.c.muted, letterSpacing: 0.3, maxChars: 20 }));
        this.add(this.icon('chevron-forward', x + tileW - 17, y + tileH / 2, 15, this.c.faint));
      });
    });
    this.y += rows.length * tileH + Math.max(0, rows.length - 1) * gap + 16;
    return this;
  }

  searchBar(placeholder = 'Search') {
    this.add(this.rect(this.x, this.y, this.w, 46, 12, this.c.paper, this.c.line));
    this.add(this.icon('search', this.x + 22, this.y + 23, 18, this.c.muted));
    this.add(this.text(placeholder, this.x + 40, this.y + 28, { size: 14, fill: this.c.faint }));
    this.y += 62;
    return this;
  }

  list(items, options = {}) {
    const gap = options.gap ?? 9;
    const h = options.h ?? 88;
    items.forEach((item) => {
      const x = this.x;
      const y = this.y;
      const w = this.w;
      this.add(this.rect(x, y, w, h, 16, this.c.card, this.c.line, 1));
      if (item.leading === 'avatar') {
        this.add(avatarSvg(this.c, item.title, x + 14, y + 14, 36));
      } else if (item.icon) {
        this.add(this.rect(x + 14, y + 14, 34, 34, 10, item.iconBg ?? this.c.waterSoft));
        this.add(this.icon(item.icon, x + 31, y + 31, 18, item.iconColor ?? this.c.water));
      }
      const textX = item.leading === 'avatar' ? x + 60 : item.icon ? x + 58 : x + 14;
      const titleWidth = item.badge ? 30 : 42;
      this.add(this.text(item.title, textX, y + 26, { size: 12, weight: 700, fill: this.c.ink, maxChars: titleWidth, maxLines: 1 }));
      if (item.subtitle) this.add(this.text(item.subtitle, textX, y + 43, { size: 11, weight: 700, fill: this.c.muted, letterSpacing: 0.3, maxChars: 42, maxLines: 1 }));
      if (item.body) this.add(this.text(item.body, x + 14, y + 61, { size: 13, fill: this.c.muted, maxChars: 42, maxLines: 1 }));
      if (item.badge) {
        const width = Math.max(42, item.badge.length * 6.2 + 16);
        this.add(this.badge(item.badge, x + w - 14 - width, y + 12, item.badgeTone ?? 'neutral'));
      }
      if (item.meta) this.add(this.text(item.meta, x + 14, y + h - 13, { size: 10, weight: 700, fill: this.c.muted, letterSpacing: 0.3, maxChars: 38 }));
      if (item.chevron !== false) this.add(this.icon('chevron-forward', x + w - 18, y + h - 23, 16, this.c.faint));
      this.y += h + gap;
    });
    this.y += 16 - gap;
    return this;
  }

  cardHeader(title, subtitle, action, y, x = this.x + 16, w = this.w - 32) {
    this.add(this.text(title, x, y + 14, { size: 17, weight: 700, fill: this.c.ink }));
    if (subtitle) this.add(this.text(subtitle, x, y + 33, { size: 13, fill: this.c.muted, maxChars: 38 }));
    if (action) this.add(this.text(action, x + w, y + 14, { size: 12, weight: 700, fill: this.c.water, anchor: 'end' }));
  }

  infoRows(rows, options = {}) {
    const h = options.h ?? 12 + rows.length * 38 + 8;
    this.card(
      h,
      (x, y, w) => {
        rows.forEach((row, index) => {
          const rowY = y + 16 + index * 38;
          this.add(this.text(row.label, x + 14, rowY + 11, { size: 11, weight: 700, fill: this.c.muted, letterSpacing: 0.3 }));
          this.add(this.text(row.value, x + w - 14, rowY + 11, { size: 13, weight: 700, fill: row.tone === 'danger' ? this.c.danger : row.tone === 'safe' ? this.c.safe : this.c.ink, anchor: 'end', maxChars: 26 }));
          if (index < rows.length - 1) this.add(`<line x1="${x + 14}" y1="${rowY + 23}" x2="${x + w - 14}" y2="${rowY + 23}" stroke="${this.c.lineSoft}"/>`);
        });
      },
    );
    return this;
  }

  form(fields, submitLabel = 'Save', options = {}) {
    const startY = this.y;
    let cy = startY + 16;
    const parts = [];
    fields.forEach((field) => {
      if (field.type === 'chips') {
        parts.push(this.text(field.label, this.x + 16, cy + 10, { size: 12, weight: 700, fill: this.c.ink }));
        cy += 18;
        const start = cy;
        let cursorX = this.x + 16;
        field.options.forEach((label) => {
          const width = Math.max(54, label.length * 6.6 + 24);
          if (cursorX + width > this.x + this.w - 16) {
            cursorX = this.x + 16;
            cy += 41;
          }
          const active = label === field.selected;
          parts.push(this.rect(cursorX, cy, width, 34, 999, active ? this.c.water : this.c.paper, active ? this.c.water : this.c.line));
          parts.push(this.text(label, cursorX + width / 2, cy + 21, { size: 12, weight: 700, fill: active ? this.c.white : this.c.muted, anchor: 'middle' }));
          cursorX += width + 7;
        });
        cy += 34 + 14;
        return;
      }
      const fieldHeight = field.multiline ? 96 : 46;
      const labelHeight = field.label ? 18 : 0;
      parts.push(this.text(field.label ?? '', this.x + 16, cy + 10, { size: 12, weight: 700, fill: this.c.ink }));
      if (field.required) parts.push(this.text('REQUIRED', this.x + this.w - 16, cy + 10, { size: 9, weight: 700, fill: this.c.danger, anchor: 'end', letterSpacing: 0.4 }));
      const fieldY = cy + labelHeight;
      parts.push(this.rect(this.x + 16, fieldY, this.w - 32, fieldHeight, 12, this.c.paper, this.c.line));
      if (field.icon) parts.push(this.icon(field.icon, this.x + 38, fieldY + 23, 18, this.c.muted));
      parts.push(
        this.text(field.value || field.placeholder || '', this.x + 56, fieldY + (field.multiline ? 25 : 29), {
          size: 15,
          fill: field.value ? this.c.ink : this.c.faint,
          maxChars: field.multiline ? 38 : 32,
          maxLines: field.multiline ? 3 : 1,
        }),
      );
      cy += labelHeight + fieldHeight + 14;
    });
    parts.push(this.button(this.x + 16, cy, this.w - 32, submitLabel, { h: 54, size: 16, icon: options.icon ?? 'checkmark' }));
    cy += 54 + 16;
    const h = cy - startY;
    // The card is drawn behind the content.
    this.add(`<rect x="${this.x}" y="${startY}" width="${this.w}" height="${h}" rx="16" fill="${this.c.card}" stroke="${this.c.line}"${this.wire ? '' : ' filter="url(#cardShadow)"'}/>`);
    this.add(parts.join(''));
    this.y = startY + h + 16;
    return this;
  }

  chartCard({ title, subtitle, data, totalLabel = '12 total', height = 120 }) {
    const h = height + 86;
    this.card(
      h,
      (x, y, w) => {
        this.cardHeader(title, subtitle, null, y);
        this.add(this.badge(totalLabel, x + w - 78, y + 12, 'water'));
        const chartX = x + 16;
        const chartY = y + 62;
        const chartW = w - 32;
        const chartH = height - 18;
        const max = Math.max(...data.map((d) => d.value), 1);
        const barW = chartW / data.length - 8;
        data.forEach((d, index) => {
          const barH = Math.max(8, (d.value / max) * chartH);
          const bx = chartX + index * (chartW / data.length) + 4;
          const by = chartY + chartH - barH;
          this.add(this.rect(bx, by, barW, barH, 5, index === data.length - 1 ? this.c.water : this.c.waterSoft));
          this.add(this.text(d.label, bx + barW / 2, chartY + chartH + 16, { size: 9, weight: 700, fill: this.c.muted, anchor: 'middle' }));
        });
      },
    );
    return this;
  }

  mapCard({ title = 'Purok map', height = 300, selected = 'P2' } = {}) {
    this.card(
      height,
      (x, y, w) => {
        this.add(this.rect(x + 1, y + 1, w - 2, height - 2, 15, this.c.waterTint));
        // roads
        this.add(`<path d="M${x + 24} ${y + 62} C${x + 110} ${y + 96}, ${x + 180} ${y + 52}, ${x + 320} ${y + 108}" stroke="${this.c.paper}" stroke-width="18" fill="none"/>`);
        this.add(`<path d="M${x + 24} ${y + 62} C${x + 110} ${y + 96}, ${x + 180} ${y + 52}, ${x + 320} ${y + 108}" stroke="${this.c.line}" stroke-width="1" fill="none"/>`);
        this.add(`<path d="M${x + 104} ${y + 20} C${x + 140} ${y + 106}, ${x + 220} ${y + 170}, ${x + 240} ${y + 270}" stroke="${this.c.paper}" stroke-width="14" fill="none"/>`);
        this.add(`<path d="M${x + 104} ${y + 20} C${x + 140} ${y + 106}, ${x + 220} ${y + 170}, ${x + 240} ${y + 270}" stroke="${this.c.line}" stroke-width="1" fill="none"/>`);
        const pins = [
          ['P1', x + 68, y + 92, 'safe'],
          ['P2', x + 156, y + 112, 'danger'],
          ['P3', x + 238, y + 76, 'caution'],
          ['P4', x + 284, y + 178, 'safe'],
          ['P5', x + 128, y + 212, 'caution'],
        ];
        pins.forEach(([label, px, py, tone]) => {
          const color = tone === 'danger' ? this.c.danger : tone === 'caution' ? this.c.caution : this.c.safe;
          const active = label === selected;
          this.add(`<circle cx="${px}" cy="${py}" r="${active ? 22 : 17}" fill="${color}" opacity="${active ? 0.22 : 0.14}"/>`);
          this.add(`<circle cx="${px}" cy="${py}" r="${active ? 12 : 9}" fill="${color}" stroke="${this.c.paper}" stroke-width="2"/>`);
          this.add(this.text(label, px, py + 3.5, { size: active ? 9 : 8, weight: 800, fill: this.c.white, anchor: 'middle' }));
        });
        this.add(this.rect(x + 14, y + height - 46, 142, 32, 10, this.c.paper));
        this.add(this.icon('locate-outline', x + 30, y + height - 30, 16, this.c.water));
        this.add(this.text('Tap a purok pin', x + 44, y + height - 25, { size: 11, weight: 700, fill: this.c.ink }));
      },
      { fill: this.c.waterTint },
    );
    return this;
  }

  qrCard({ title = 'Source QR', code = 'WT1:WS-P1-01-1000', name = 'Mabini Deep Well' } = {}) {
    this.card(
      238,
      (x, y, w) => {
        this.add(this.caption(title, x + 16, y + 23, this.c.muted));
        this.add(this.text(name, x + 16, y + 47, { size: 17, weight: 700, fill: this.c.ink }));
        const size = 136;
        const qx = x + 16;
        const qy = y + 62;
        this.add(this.rect(qx, qy, size, size, 12, this.c.paper, this.c.line));
        // deterministic QR-like pattern
        const cells = 17;
        const cell = (size - 16) / cells;
        for (let row = 0; row < cells; row += 1) {
          for (let col = 0; col < cells; col += 1) {
            const finder = (row < 4 && col < 4) || (row < 4 && col > 12) || (row > 12 && col < 4);
            const on = finder || ((row * 7 + col * 11 + row * col) % 5 < 2);
            if (on) this.add(this.rect(qx + 8 + col * cell, qy + 8 + row * cell, cell, cell, 2, this.c.ink));
          }
        }
        this.add(this.text('Scan at the source', x + 170, y + 86, { size: 11, weight: 700, fill: this.c.muted, maxChars: 18 }));
        this.add(this.text(code, x + 170, y + 108, { size: 12, weight: 600, fill: this.c.ink, mono: true, maxChars: 18 }));
        this.add(this.button(x + 170, y + 124, w - 186, 'Share QR', { variant: 'outline', h: 34, size: 11, icon: 'share-outline' }));
        this.add(this.text('Offline-ready · demo QR', x + 170, y + 180, { size: 10, weight: 700, fill: this.c.muted, maxChars: 18 }));
      },
    );
    return this;
  }

  scanCard() {
    this.card(
      330,
      (x, y, w) => {
        this.add(this.rect(x + 1, y + 1, w - 2, 250, 15, this.c.ink));
        this.add(this.rect(x + 1, y + 1, w - 2, 250, 15, this.c.water, 0, 1, 0.12));
        // camera viewfinder frame
        const fx = x + 74;
        const fy = y + 54;
        const fs = 210;
        const corner = 24;
        const stroke = this.c.white;
        const paths = [
          `M${fx} ${fy + corner} V${fy} H${fx + corner}`,
          `M${fx + fs - corner} ${fy} H${fx + fs} V${fy + corner}`,
          `M${fx + fs} ${fy + fs - corner} V${fy + fs} H${fx + fs - corner}`,
          `M${fx + corner} ${fy + fs} H${fx} V${fy + fs - corner}`,
        ];
        paths.forEach((d) => this.add(`<path d="${d}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`));
        this.add(this.icon('qr-code-outline', x + w / 2, y + 160, 48, this.c.white));
        this.add(this.text('Align the source QR inside the frame', x + w / 2, y + 270, { size: 11, weight: 700, fill: this.c.muted, anchor: 'middle' }));
        this.add(this.button(x + 16, y + 290, w - 32, 'Enter code manually', { variant: 'secondary', h: 46, size: 13, icon: 'keypad-outline' }));
      },
      { fill: this.c.ink, stroke: this.c.ink },
    );
    return this;
  }

  timeline(items) {
    const h = 20 + items.length * 58 + 8;
    this.card(
      h,
      (x, y, w) => {
        items.forEach((item, index) => {
          const cy = y + 24 + index * 58;
          const tone = item.tone === 'danger' ? this.c.danger : item.tone === 'safe' ? this.c.safe : this.c.water;
          this.add(`<circle cx="${x + 22}" cy="${cy}" r="7" fill="${tone}" opacity="0.18"/>`);
          this.add(`<circle cx="${x + 22}" cy="${cy}" r="3.5" fill="${tone}"/>`);
          if (index < items.length - 1) this.add(`<line x1="${x + 22}" y1="${cy + 8}" x2="${x + 22}" y2="${cy + 50}" stroke="${this.c.line}"/>`);
          this.add(this.text(item.title, x + 40, cy + 4, { size: 12, weight: 700, fill: this.c.ink, maxChars: 32 }));
          this.add(this.text(item.body, x + 40, cy + 21, { size: 12, fill: this.c.muted, maxChars: 38, maxLines: 1 }));
          this.add(this.text(item.time, x + w - 14, cy + 4, { size: 10, weight: 700, fill: this.c.muted, anchor: 'end' }));
        });
      },
    );
    return this;
  }

  notice({ title, body, tone = 'water', icon = 'information-circle-outline' }) {
    const bg = tone === 'danger' ? this.c.dangerSoft : tone === 'caution' ? this.c.cautionSoft : tone === 'safe' ? this.c.safeSoft : this.c.waterTint;
    const fg = tone === 'danger' ? this.c.danger : tone === 'caution' ? this.c.caution : tone === 'safe' ? this.c.safe : this.c.waterDark;
    const h = body ? 84 : 62;
    this.card(
      h,
      (x, y, w) => {
        this.add(this.rect(x + 14, y + 14, 34, 34, 10, this.c.paper));
        this.add(this.icon(icon, x + 31, y + 31, 18, fg));
        this.add(this.text(title, x + 58, y + 24, { size: 12, weight: 700, fill: fg, maxChars: 34 }));
        if (body) this.add(this.text(body, x + 58, y + 42, { size: 13, fill: this.c.muted, maxChars: 42, maxLines: 2 }));
      },
      { fill: bg, stroke: fg },
    );
    return this;
  }

  emptyCard({ title = 'Nothing here yet', body = 'New items will appear here.', icon = 'file-tray-outline' }) {
    this.card(
      190,
      (x, y, w) => {
        this.add(this.rect(x + w / 2 - 30, y + 34, 60, 60, 20, this.c.waterSoft));
        this.add(this.icon(icon, x + w / 2, y + 64, 28, this.c.water));
        this.add(this.text(title, x + w / 2, y + 122, { size: 17, weight: 700, fill: this.c.ink, anchor: 'middle' }));
        this.add(this.text(body, x + w / 2, y + 145, { size: 13, fill: this.c.muted, anchor: 'middle', maxChars: 38 }));
      },
    );
    return this;
  }

  profileCard({ name = 'Juan dela Cruz', email = 'resident1@watertrack.ph', purok = 'Purok 1 — Mabini', role = 'Resident', household = 'HH-P1-01' }) {
    this.card(
      126,
      (x, y, w) => {
        this.add(avatarSvg(this.c, name, x + 16, y + 18, 64));
        this.add(this.text(name, x + 94, y + 36, { size: 17, weight: 700, fill: this.c.ink, maxChars: 24 }));
        this.add(this.text(email, x + 94, y + 55, { size: 12, fill: this.c.muted, maxChars: 30 }));
        this.add(this.badge(role, x + 94, y + 68, 'water'));
        this.add(this.badge(purok.split(' — ')[0], x + 154, y + 68, 'neutral'));
        this.add(this.text(household, x + 16, y + 112, { size: 11, weight: 700, fill: this.c.muted, letterSpacing: 0.3 }));
      },
    );
    return this;
  }

  actionRows(items) {
    const h = 8 + items.length * 52;
    this.card(
      h,
      (x, y, w) => {
        items.forEach((item, index) => {
          const iy = y + 8 + index * 52;
          this.add(this.rect(x + 14, iy + 8, 34, 34, 10, item.tone === 'danger' ? this.c.dangerSoft : this.c.waterSoft));
          this.add(this.icon(item.icon, x + 31, iy + 25, 18, item.tone === 'danger' ? this.c.danger : this.c.water));
          this.add(this.text(item.label, x + 58, iy + 29, { size: 13, weight: 700, fill: item.tone === 'danger' ? this.c.danger : this.c.ink }));
          if (item.value) this.add(this.text(item.value, x + w - 32, iy + 29, { size: 11, weight: 700, fill: this.c.muted, anchor: 'end' }));
          this.add(this.icon('chevron-forward', x + w - 16, iy + 25, 16, this.c.faint));
          if (index < items.length - 1) this.add(`<line x1="${x + 58}" y1="${iy + 50}" x2="${x + w - 14}" y2="${iy + 50}" stroke="${this.c.lineSoft}"/>`);
        });
      },
    );
    return this;
  }

  metricRows(items) {
    const h = 10 + items.length * 34;
    this.card(
      h,
      (x, y, w) => {
        items.forEach((item, index) => {
          const iy = y + 18 + index * 34;
          this.add(this.text(item.label, x + 14, iy, { size: 12, fill: this.c.muted, maxChars: 28 }));
          this.add(this.text(item.value, x + w - 14, iy, { size: 12, weight: 700, fill: item.tone === 'danger' ? this.c.danger : item.tone === 'safe' ? this.c.safe : this.c.ink, anchor: 'end' }));
        });
      },
    );
    return this;
  }

  exportGrid() {
    const gap = 8;
    const tileW = (this.w - gap) / 2;
    const items = [
      ['document-text-outline', 'Incidents CSV'],
      ['home-outline', 'Sanitation CSV'],
      ['document-outline', 'Summary PDF'],
      ['share-outline', 'Share report'],
    ];
    items.forEach(([iconName, label], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = this.x + col * (tileW + gap);
      const y = this.y + row * 46;
      this.add(this.button(x, y, tileW, label, { variant: 'outline', h: 40, size: 12, icon: iconName }));
    });
    this.y += 2 * 46 + 8 + 16;
    return this;
  }
}

export function renderScreen(spec, mode, glyphs) {
  const colors = mode === 'dark' ? dark : light;
  const isWire = mode === 'wire';
  const c = isWire ? wire : colors;
  const hasTabs = Boolean(spec.role && spec.tab);
  const content = new Renderer(c, glyphs, { wire: isWire, y: 127, maxY: hasTabs ? 745 : 816 });
  spec.draw?.(content);
  const header = spec.header
    ? headerSvg(c, glyphs, {
        ...spec.header,
        back: spec.header.back ?? false,
        showBrand: spec.header.showBrand ?? !spec.header.back,
        user: spec.header.user ?? 'Maria Santos',
      })
    : '';
  const tabbar = hasTabs ? tabBarSvg(c, glyphs, spec.role, spec.tab) : '';
  const defs = `
    <defs>
      <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${c.shadow}" flood-opacity="0.14"/>
      </filter>
      <clipPath id="contentClip"><rect x="0" y="111" width="${W}" height="${hasTabs ? 650 : 733}"/></clipPath>
    </defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(spec.title)}">
${defs}
<rect width="${W}" height="${H}" fill="${c.bg}"/>
${spec.header ? `<rect x="0" y="0" width="${W}" height="111" fill="${c.paper}"/>` : ''}
${statusBarSvg(c, glyphs, c.ink)}
${header}
<g clip-path="url(#contentClip)">${content.parts.join('')}</g>
${tabbar}
</svg>`;
}

export function renderAuth(spec, mode, glyphs) {
  const isWire = mode === 'wire';
  const c = isWire ? wire : mode === 'dark' ? dark : light;
  const compact = Boolean(spec.compactHero);
  const heroH = compact ? 205 : 292;
  const sheetY = heroH - 18;
  const parts = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${c.water}"/>`);
  if (!isWire) {
    parts.push(`<rect width="${W}" height="${heroH + 30}" fill="url(#authGradient)"/>`);
    parts.push(`<circle cx="330" cy="66" r="92" fill="${c.white}" opacity="0.07"/>`);
    parts.push(`<circle cx="52" cy="210" r="118" fill="${c.white}" opacity="0.05"/>`);
  }
  parts.push(statusBarSvg(c, glyphs, c.white));
  if (spec.back) {
    parts.push(`<rect x="20" y="62" width="40" height="40" rx="13" fill="rgba(255,255,255,0.16)"/>`);
    parts.push(iconSvg(glyphs, 'chevron-back', 40, 82, 22, c.white));
  } else {
    parts.push(brandMark(glyphs, c, 22, 64, 42));
  }
  parts.push(`<text x="${spec.back ? 72 : 76}" y="80" font-family="${FONT_STACK}" font-size="10" font-weight="700" letter-spacing="1.4" fill="${c.white}">WATERTRACK</text>`);
  parts.push(`<text x="${spec.back ? 72 : 76}" y="96" font-family="${FONT_STACK}" font-size="13" fill="${c.white}" opacity="0.85">Barangay San Isidro</text>`);
  const titleY = compact ? 134 : 154;
  const titleLines = String(spec.heroTitle ?? spec.titleText ?? spec.title).split('\n');
  titleLines.forEach((line, index) => {
    parts.push(`<text x="22" y="${titleY + index * 37}" font-family="${FONT_STACK}" font-size="32" font-weight="800" letter-spacing="-0.5" fill="${c.white}">${escapeXml(line)}</text>`);
  });
  if (spec.subtitle) {
    parts.push(`<text x="22" y="${titleY + titleLines.length * 30 + 8}" font-family="${FONT_STACK}" font-size="15" fill="${c.white}" opacity="0.9">${escapeXml(truncate(spec.subtitle, 46))}</text>`);
  }
  parts.push(`<path d="M0 ${sheetY + 28} Q0 ${sheetY} 28 ${sheetY} H${W - 28} Q${W} ${sheetY} ${W} ${sheetY + 28} V${H} H0 Z" fill="${c.bg}"/>`);
  const cardX = 18;
  const cardY = sheetY + 18;
  const cardW = W - 36;
  const cardH = spec.cardHeight ?? (compact ? 500 : 430);
  parts.push(`<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="20" fill="${c.paper}" stroke="${c.line}"${isWire ? '' : ' filter="url(#cardShadow)"'}/>`);
  const auth = new AuthCardRenderer(c, glyphs, { x: cardX + 18, y: cardY + 18, w: cardW - 36, wire: isWire });
  spec.drawAuth?.(auth);
  parts.push(auth.parts.join(''));
  if (spec.footer) {
    parts.push(`<text x="${W / 2}" y="${Math.min(H - 24, cardY + cardH + 26)}" font-family="${FONT_STACK}" font-size="13" fill="${c.muted}" text-anchor="middle">${escapeXml(truncate(spec.footer, 50))}</text>`);
  }
  const defs = `<defs>
    <linearGradient id="authGradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.water}"/>
      <stop offset="1" stop-color="${c.waterDark}"/>
    </linearGradient>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${c.shadow}" flood-opacity="0.14"/>
    </filter>
  </defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(spec.title)}">
${defs}
${parts.join('')}
</svg>`;
}

export class AuthCardRenderer extends Renderer {
  constructor(colors, glyphs, options) {
    super(colors, glyphs, { ...options, y: options.y ?? 0, maxY: 1000 });
    this.x = options.x;
    this.y = options.y;
    this.w = options.w;
  }

  label(value, y) {
    return this.text(value, this.x, y, { size: 12, weight: 700, fill: this.c.ink });
  }

  field(label, value, y, options = {}) {
    const { icon = null, h = 46, placeholder = false, required = false } = options;
    const parts = [];
    if (label) {
      parts.push(this.text(label, this.x, y + 10, { size: 12, weight: 700, fill: this.c.ink }));
      if (required) parts.push(this.text('REQUIRED', this.x + this.w, y + 10, { size: 9, weight: 700, fill: this.c.danger, anchor: 'end', letterSpacing: 0.4 }));
    }
    const fieldY = y + 18;
    parts.push(this.rect(this.x, fieldY, this.w, h, 12, this.c.paper, this.c.line));
    if (icon) parts.push(this.icon(icon, this.x + 22, fieldY + h / 2, 18, this.c.muted));
    parts.push(this.text(value || (placeholder ? 'Placeholder' : ''), this.x + (icon ? 40 : 12), fieldY + h / 2 + 5, { size: 15, fill: value ? this.c.ink : this.c.faint, maxChars: 34 }));
    this.add(parts.join(''));
    return fieldY + h;
  }

  button(y, title, options = {}) {
    this.add(super.button(this.x, y, this.w, title, { h: 54, size: 16, ...options }));
    return y + 54;
  }

  chips(y, options, selected) {
    let cursorX = this.x;
    let cursorY = y;
    const parts = [];
    options.forEach((label) => {
      const width = Math.max(54, label.length * 6.6 + 24);
      if (cursorX + width > this.x + this.w) {
        cursorX = this.x;
        cursorY += 41;
      }
      const active = label === selected;
      parts.push(this.rect(cursorX, cursorY, width, 34, 999, active ? this.c.water : this.c.paper, active ? this.c.water : this.c.line));
      parts.push(this.text(label, cursorX + width / 2, cursorY + 21, { size: 12, weight: 700, fill: active ? this.c.white : this.c.muted, anchor: 'middle' }));
      cursorX += width + 7;
    });
    this.add(parts.join(''));
    return cursorY + 34;
  }

  demoBox(y, text, chips) {
    const h = 92;
    this.add(this.rect(this.x, y, this.w, h, 12, this.c.waterTint, this.c.line));
    this.add(this.text(text, this.x + 12, y + 22, { size: 11, weight: 700, fill: this.c.muted, letterSpacing: 0.3, maxChars: 42 }));
    let cx = this.x + 12;
    chips.forEach((label) => {
      const width = Math.max(54, label.length * 6.6 + 24);
      this.add(this.rect(cx, y + 34, width, 30, 999, this.c.paper, this.c.line));
      this.add(this.text(label, cx + width / 2, y + 54, { size: 11, weight: 700, fill: this.c.muted, anchor: 'middle' }));
      cx += width + 7;
    });
    this.add(this.text('Password: WaterTrack123!', this.x + 12, y + 80, { size: 12, fill: this.c.muted, maxChars: 40 }));
    return y + h;
  }
}

export function renderCover(glyphs, options = {}) {
  const { title = 'WaterTrack', subtitle = 'Mobile UI/UX Design', suffix = 'Figma Design', accent = light.water } = options;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1024" viewBox="0 0 1440 1024" role="img" aria-label="${escapeXml(title)} cover">
  <defs>
    <linearGradient id="coverGradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light.water}"/>
      <stop offset="1" stop-color="${light.waterDark}"/>
    </linearGradient>
    <filter id="coverShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#0F1F2E" flood-opacity="0.20"/>
    </filter>
  </defs>
  <rect width="1440" height="1024" fill="#F5F8FB"/>
  <rect x="70" y="70" width="1300" height="884" rx="32" fill="url(#coverGradient)"/>
  <circle cx="1210" cy="180" r="210" fill="#FFFFFF" opacity="0.07"/>
  <circle cx="210" cy="870" r="260" fill="#FFFFFF" opacity="0.06"/>
  <rect x="120" y="128" width="86" height="86" rx="26" fill="#FFFFFF" opacity="0.16"/>
  ${iconSvg(glyphs, 'water', 163, 171, 48, '#FFFFFF')}
  <text x="120" y="292" font-family="${FONT_STACK}" font-size="22" font-weight="700" letter-spacing="4" fill="#FFFFFF" opacity="0.8">WATERTRACK · SAN ISIDRO</text>
  <text x="120" y="390" font-family="${FONT_STACK}" font-size="86" font-weight="800" letter-spacing="-2" fill="#FFFFFF">${escapeXml(title)}</text>
  <text x="120" y="450" font-family="${FONT_STACK}" font-size="32" font-weight="600" fill="#FFFFFF" opacity="0.9">${escapeXml(subtitle)}</text>
  <text x="120" y="510" font-family="${FONT_STACK}" font-size="18" font-weight="600" fill="#FFFFFF" opacity="0.72">${escapeXml(suffix)} · 390 × 844 · Light, Dark &amp; Wireframe</text>
  <g transform="translate(860 160)" filter="url(#coverShadow)">
    <rect width="240" height="520" rx="34" fill="#FFFFFF"/>
    <rect x="14" y="14" width="212" height="492" rx="24" fill="#F5F8FB"/>
    <rect x="28" y="28" width="184" height="88" rx="18" fill="${light.water}"/>
    <circle cx="66" cy="72" r="17" fill="#FFFFFF" opacity="0.18"/>
    ${iconSvg(glyphs, 'water', 66, 72, 20, '#FFFFFF')}
    <rect x="92" y="56" width="104" height="10" rx="5" fill="#FFFFFF" opacity="0.9"/>
    <rect x="92" y="74" width="74" height="8" rx="4" fill="#FFFFFF" opacity="0.55"/>
    <rect x="28" y="132" width="184" height="74" rx="16" fill="#FFFFFF" stroke="#D9E2EC"/>
    <rect x="42" y="146" width="72" height="8" rx="4" fill="#829AB1" opacity="0.7"/>
    <rect x="42" y="164" width="120" height="22" rx="6" fill="#0F1F2E" opacity="0.9"/>
    <rect x="28" y="220" width="88" height="88" rx="16" fill="#FFFFFF" stroke="#D9E2EC"/>
    <rect x="124" y="220" width="88" height="88" rx="16" fill="#FFFFFF" stroke="#D9E2EC"/>
    <rect x="42" y="236" width="30" height="30" rx="9" fill="#E6F4FB"/>
    ${iconSvg(glyphs, 'pulse-outline', 57, 251, 16, light.water)}
    <rect x="138" y="236" width="30" height="30" rx="9" fill="#E6F4FB"/>
    ${iconSvg(glyphs, 'map-outline', 153, 251, 16, light.water)}
    <rect x="42" y="276" width="58" height="8" rx="4" fill="#627D98"/>
    <rect x="138" y="276" width="58" height="8" rx="4" fill="#627D98"/>
    <rect x="28" y="322" width="184" height="70" rx="16" fill="#FFFFFF" stroke="#D9E2EC"/>
    <rect x="42" y="336" width="52" height="8" rx="4" fill="#B26A00"/>
    <rect x="42" y="354" width="140" height="8" rx="4" fill="#829AB1" opacity="0.6"/>
    <rect x="42" y="370" width="112" height="8" rx="4" fill="#829AB1" opacity="0.4"/>
    <rect x="28" y="406" width="184" height="46" rx="12" fill="${light.water}"/>
    <text x="120" y="435" font-family="${FONT_STACK}" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">Rate water</text>
    <rect x="28" y="466" width="184" height="1" fill="#D9E2EC"/>
    ${iconSvg(glyphs, 'home-outline', 44, 490, 18, light.muted)}
    ${iconSvg(glyphs, 'search-outline', 82, 490, 18, light.muted)}
    ${iconSvg(glyphs, 'document-text-outline', 120, 490, 18, light.muted)}
    ${iconSvg(glyphs, 'add-circle-outline', 158, 490, 18, light.muted)}
    ${iconSvg(glyphs, 'person-outline', 196, 490, 18, light.muted)}
  </g>
  <g transform="translate(1130 210)">
    <rect width="210" height="460" rx="30" fill="#0F2436" opacity="0.96"/>
    <rect x="14" y="14" width="182" height="432" rx="22" fill="#081826"/>
    <rect x="28" y="28" width="154" height="92" rx="18" fill="#4FC3F7" opacity="0.16"/>
    ${iconSvg(glyphs, 'shield-checkmark-outline', 105, 74, 42, '#81D4FA')}
    <rect x="28" y="138" width="76" height="74" rx="16" fill="#0F2436" stroke="#1E3A4F"/>
    <rect x="114" y="138" width="68" height="74" rx="16" fill="#0F2436" stroke="#1E3A4F"/>
    <rect x="28" y="226" width="154" height="86" rx="16" fill="#0F2436" stroke="#1E3A4F"/>
    <rect x="42" y="242" width="56" height="8" rx="4" fill="#9FB6C9"/>
    <rect x="42" y="260" width="110" height="18" rx="5" fill="#EAF3FA" opacity="0.9"/>
    <rect x="28" y="326" width="154" height="46" rx="12" fill="#4FC3F7"/>
    <text x="105" y="355" font-family="${FONT_STACK}" font-size="14" font-weight="700" fill="#081826" text-anchor="middle">Review incidents</text>
    <rect x="28" y="386" width="154" height="1" fill="#1E3A4F"/>
    ${iconSvg(glyphs, 'grid-outline', 50, 414, 18, '#4FC3F7')}
    ${iconSvg(glyphs, 'alert-circle-outline', 94, 414, 18, '#9FB6C9')}
    ${iconSvg(glyphs, 'bar-chart-outline', 138, 414, 18, '#9FB6C9')}
    ${iconSvg(glyphs, 'people-outline', 182, 414, 18, '#9FB6C9')}
  </g>
  <text x="120" y="900" font-family="${FONT_STACK}" font-size="14" font-weight="700" letter-spacing="2" fill="#FFFFFF" opacity="0.72">BARANGAY WATER &amp; SANITATION · MOBILE APP</text>
</svg>`;
}
