/* ==========================================================================
   WaterTrack Figma design generator · core
   Pure SVG primitives. Runs in Node (preview) and in the Figma plugin sandbox.
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = (root.WT = root.WT || {});

  WT.C = {
    water: '#0288D1',
    waterDark: '#01579B',
    waterDeep: '#0B4F6C',
    waterSoft: '#E6F4FB',
    waterTint: '#F1F9FE',
    teal: '#00897B',
    tealSoft: '#E0F2F1',
    green: '#2E7D32',
    greenSoft: '#EDF7ED',
    amber: '#B26A00',
    amberSoft: '#FFF7E6',
    red: '#C62828',
    redSoft: '#FEF3F2',
    ink: '#0F1F2E',
    text: '#243B53',
    muted: '#627D98',
    faint: '#829AB1',
    line: '#D9E2EC',
    lineSoft: '#EDF2F7',
    bg: '#F5F8FB',
    paper: '#FFFFFF',
    dark: '#0B1F33',
    dark2: '#102A43',
    white: '#FFFFFF',
    black: '#000000',
  };

  WT.FONT = 'Inter';
  WT.FONT_MONO = 'Consolas';

  let uid = 0;
  WT.uid = (prefix = 'id') => `${prefix}-${++uid}`;

  WT.esc = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  WT.wrap = (value, maxChars = 48) => {
    if (Array.isArray(value)) return value;
    const paragraphs = String(value == null ? '' : value).split('\n');
    const out = [];
    paragraphs.forEach((paragraph) => {
      let line = '';
      paragraph.split(/\s+/).filter(Boolean).forEach((word) => {
        if (!line) {
          line = word;
        } else if ((line + ' ' + word).length <= maxChars) {
          line += ' ' + word;
        } else {
          out.push(line);
          line = word;
        }
      });
      if (line) out.push(line);
    });
    return out.length ? out : [''];
  };

  WT.rect = (x, y, w, h, opts = {}) => {
    const fill = opts.fill == null ? 'none' : opts.fill;
    const stroke = opts.stroke ? ` stroke="${opts.stroke}" stroke-width="${opts.sw || 1}"` : '';
    const rx = opts.rx ? ` rx="${opts.rx}"` : '';
    const opacity = opts.opacity == null ? '' : ` opacity="${opts.opacity}"`;
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : '';
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke}${rx}${opacity}${dash}/>`;
  };

  WT.circle = (cx, cy, r, opts = {}) => {
    const fill = opts.fill == null ? 'none' : opts.fill;
    const stroke = opts.stroke ? ` stroke="${opts.stroke}" stroke-width="${opts.sw || 1}"` : '';
    const opacity = opts.opacity == null ? '' : ` opacity="${opts.opacity}"`;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke}${opacity}/>`;
  };

  WT.line = (x1, y1, x2, y2, opts = {}) => {
    const stroke = opts.stroke || WT.C.line;
    const sw = opts.sw || 1;
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : '';
    const cap = opts.cap ? ` stroke-linecap="${opts.cap}"` : '';
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${dash}${cap}/>`;
  };

  WT.text = (x, y, content, opts = {}) => {
    const size = opts.size || 13;
    const weight = opts.weight || 400;
    const color = opts.color || WT.C.text;
    const anchor = opts.anchor ? ` text-anchor="${opts.anchor}"` : '';
    const family = opts.family || WT.FONT;
    const opacity = opts.opacity == null ? '' : ` opacity="${opts.opacity}"`;
    const letter = opts.letter ? ` letter-spacing="${opts.letter}"` : '';
    return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${color}"${anchor}${opacity}${letter}>${WT.esc(content)}</text>`;
  };

  WT.textLines = (x, y, content, opts = {}) => {
    const size = opts.size || 13;
    const weight = opts.weight || 400;
    const color = opts.color || WT.C.text;
    const lh = opts.lh || Math.round(size * 1.45);
    const maxChars = opts.maxChars || Math.max(8, Math.floor((opts.w || 358) / (size * 0.56)));
    const lines = WT.wrap(content, maxChars);
    const anchor = opts.anchor ? ` text-anchor="${opts.anchor}"` : '';
    const family = opts.family || WT.FONT;
    const opacity = opts.opacity == null ? '' : ` opacity="${opts.opacity}"`;
    const letter = opts.letter ? ` letter-spacing="${opts.letter}"` : '';
    const tspans = lines
      .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : lh}">${WT.esc(line)}</tspan>`)
      .join('');
    return {
      h: lines.length * lh,
      lines,
      svg: `<text x="${x}" y="${y + size}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${color}"${anchor}${opacity}${letter}>${tspans}</text>`,
    };
  };

  WT.ICONS = {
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
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5 12a10 10 0 0 1 14 0"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><path d="M12 19h.01"/>',
    battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4"/><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/>',
  };

  WT.icon = (name, x, y, size = 18, color = WT.C.muted, sw = 1.8) => {
    const paths = WT.ICONS[name] || '';
    return `<g transform="translate(${x},${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
  };

  WT.iconBlock = (name, size = 18, color = WT.C.muted) => ({
    w: size,
    h: size,
    svg: WT.icon(name, 0, 0, size, color),
  });

  WT.svg = (w, h, content, defs = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${defs ? `<defs>${defs}</defs>` : ''}${content}</svg>`;

  WT.block = (w, h, svg) => ({ w, h, svg });
})();


/* ==========================================================================
   WaterTrack Figma design generator · content blocks
   Every block returns { w, h, svg } and draws at local (0, 0).
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.TONES = {
    info: { bg: C.waterSoft, border: '#B9E2F5', text: C.waterDark },
    safe: { bg: C.greenSoft, border: '#B7DFB9', text: C.green },
    caution: { bg: C.amberSoft, border: '#F2D29B', text: C.amber },
    danger: { bg: C.redSoft, border: '#F4B8B2', text: C.red },
    dark: { bg: C.dark, border: C.dark, text: C.white },
    neutral: { bg: C.lineSoft, border: C.line, text: C.muted },
  };

  WT.tone = (tone) => WT.TONES[tone] || WT.TONES.neutral;

  WT.vstack = (blocks, gap = 8) => {
    const items = (blocks || []).filter(Boolean);
    if (!items.length) return WT.block(0, 0, '');
    const w = Math.max(...items.map((b) => b.w || 0), 0);
    let y = 0;
    let svg = '';
    items.forEach((item, index) => {
      svg += `<g transform="translate(0,${y})">${item.svg}</g>`;
      y += item.h;
      if (index < items.length - 1) y += gap;
    });
    return WT.block(w, Math.max(0, y), svg);
  };

  WT.hstack = (blocks, gap = 8, align = 'start') => {
    const items = (blocks || []).filter(Boolean);
    if (!items.length) return WT.block(0, 0, '');
    const h = Math.max(...items.map((b) => b.h || 0), 0);
    let x = 0;
    let svg = '';
    items.forEach((item, index) => {
      const y = align === 'center' ? (h - item.h) / 2 : align === 'end' ? h - item.h : 0;
      svg += `<g transform="translate(${x},${y})">${item.svg}</g>`;
      x += item.w;
      if (index < items.length - 1) x += gap;
    });
    return WT.block(Math.max(0, x), h, svg);
  };

  WT.centerBlock = (block, w) =>
    WT.block(w, block.h, `<g transform="translate(${Math.max(0, (w - block.w) / 2)},0)">${block.svg}</g>`);

  WT.centeredRow = (blocks, gap = 8, w = 358) =>
    WT.centerBlock(WT.hstack(blocks, gap, 'center'), w);

  WT.rowBetween = (left, right, w) => {
    const h = Math.max(left.h, right.h);
    const rightX = Math.max(0, w - right.w);
    return WT.block(
      w,
      h,
      `<g>${left.svg}</g><g transform="translate(${rightX},${(h - right.h) / 2})">${right.svg}</g>`
    );
  };

  WT.grid = (factories, w, cols = 2, gap = 8, rowGap = gap) => {
    const colW = (w - gap * (cols - 1)) / cols;
    const blocks = factories.map((factory) =>
      typeof factory === 'function' ? factory(colW) : factory
    );
    const rows = [];
    for (let i = 0; i < blocks.length; i += cols) rows.push(blocks.slice(i, i + cols));
    const rowBlocks = rows.map((row) => {
      const rowH = Math.max(...row.map((b) => b.h));
      let svg = '';
      row.forEach((block, index) => {
        const x = index * (colW + gap);
        const y = (rowH - block.h) / 2;
        svg += `<g transform="translate(${x},${y})">${block.svg}</g>`;
      });
      return WT.block(w, rowH, svg);
    });
    return WT.vstack(rowBlocks, rowGap);
  };

  WT.textBlock = (content, opts = {}) => {
    const w = opts.w || 358;
    const size = opts.size || 13;
    const weight = opts.weight || 400;
    const color = opts.color || C.text;
    const lh = opts.lh || Math.round(size * 1.45);
    const res = WT.textLines(0, 0, content, {
      w,
      size,
      weight,
      color,
      lh,
      maxChars: opts.maxChars,
      anchor: opts.anchor,
      letter: opts.letter,
      opacity: opts.opacity,
    });
    return WT.block(w, res.h, res.svg);
  };

  WT.centeredText = (content, opts = {}) => {
    const w = opts.w || 358;
    const res = WT.textLines(w / 2, 0, content, {
      ...opts,
      w,
      anchor: 'middle',
    });
    return WT.block(w, res.h, res.svg);
  };

  WT.titleBlock = (title, subtitle, opts = {}) => {
    const w = opts.w || 358;
    const titleB = WT.textBlock(title, {
      w,
      size: opts.size || 23,
      weight: 700,
      color: opts.color || C.ink,
      lh: opts.lh || Math.round((opts.size || 23) * 1.2),
    });
    const subB = subtitle
      ? WT.textBlock(subtitle, {
          w,
          size: opts.subSize || 11,
          weight: 400,
          color: C.muted,
          lh: 16,
        })
      : null;
    return WT.vstack([titleB, subB], opts.gap == null ? 4 : opts.gap);
  };

  WT.sectionTitle = (text, w = 358) =>
    WT.textBlock(String(text).toUpperCase(), {
      w,
      size: 9,
      weight: 700,
      color: C.faint,
      lh: 13,
      letter: '0.08em',
      maxChars: 80,
    });

  WT.badge = (label, tone = 'neutral', opts = {}) => {
    const t = WT.tone(tone);
    const size = opts.size || 8.5;
    const h = opts.h || 20;
    const w = opts.w || Math.max(28, String(label).length * (size * 0.62) + 14);
    const svg =
      WT.rect(0, 0, w, h, { fill: t.bg, stroke: t.border, rx: h / 2 }) +
      WT.text(w / 2, h / 2 + size * 0.36, label, {
        size,
        weight: 700,
        color: t.text,
        anchor: 'middle',
      });
    return WT.block(w, h, svg);
  };

  WT.chip = (label, active = false, opts = {}) => {
    const size = opts.size || 9.5;
    const h = opts.h || 28;
    const w = opts.w || Math.max(40, String(label).length * (size * 0.62) + 18);
    const fill = active ? C.waterSoft : C.paper;
    const stroke = active ? '#9AD3EE' : C.line;
    const color = active ? C.waterDark : C.muted;
    const svg =
      WT.rect(0, 0, w, h, { fill, stroke, rx: h / 2 }) +
      WT.text(w / 2, h / 2 + size * 0.36, label, {
        size,
        weight: active ? 700 : 600,
        color,
        anchor: 'middle',
      });
    return WT.block(w, h, svg);
  };

  WT.chipRow = (items, w = 358, active = 0) => {
    const chips = items.map((item, index) => WT.chip(item, index === active));
    return WT.hstack(chips, 6);
  };

  WT.button = (label, opts = {}) => {
    const variant = opts.variant || 'primary';
    const h = opts.h || (opts.small ? 34 : 44);
    const size = opts.size || (opts.small ? 10 : 11.5);
    const w = opts.w || Math.max(120, String(label).length * size * 0.62 + 32);
    let fill = C.water;
    let stroke = C.water;
    let color = C.white;
    if (variant === 'secondary') {
      fill = C.paper;
      stroke = C.line;
      color = C.ink;
    } else if (variant === 'ghost') {
      fill = 'none';
      stroke = C.line;
      color = C.ink;
    } else if (variant === 'danger') {
      fill = C.paper;
      stroke = '#EFB4B4';
      color = C.red;
    } else if (variant === 'dark') {
      fill = C.ink;
      stroke = C.ink;
      color = C.white;
    }
    let svg = WT.rect(0, 0, w, h, { fill, stroke, rx: opts.rx || 12 });
    if (opts.icon) {
      const iconColor = variant === 'primary' || variant === 'dark' ? C.white : color;
      svg += WT.icon(opts.icon, 14, (h - 16) / 2, 16, iconColor, 2);
    }
    svg += WT.text(w / 2, h / 2 + size * 0.36, label, {
      size,
      weight: 700,
      color,
      anchor: 'middle',
    });
    return WT.block(w, h, svg);
  };

  WT.iconButton = (name, opts = {}) => {
    const size = opts.size || 36;
    const svg =
      WT.rect(0, 0, size, size, { fill: C.paper, stroke: C.line, rx: 10 }) +
      WT.icon(name, (size - 17) / 2, (size - 17) / 2, 17, opts.color || C.muted);
    return WT.block(size, size, svg);
  };

  WT.avatar = (initials = 'JD', size = 36, opts = {}) => {
    const fill = opts.fill || C.waterSoft;
    const color = opts.color || C.waterDark;
    const svg =
      WT.circle(size / 2, size / 2, size / 2, { fill, stroke: opts.stroke || '#B9E2F5' }) +
      WT.text(size / 2, size / 2 + size * 0.14, initials, {
        size: size * 0.3,
        weight: 700,
        color,
        anchor: 'middle',
      });
    return WT.block(size, size, svg);
  };

  WT.brandMark = (size = 30) => {
    const svg =
      WT.rect(0, 0, size, size, { fill: C.water, rx: size * 0.3 }) +
      WT.text(size / 2, size / 2 + size * 0.16, 'W', {
        size: size * 0.52,
        weight: 800,
        color: C.white,
        anchor: 'middle',
      });
    return WT.block(size, size, svg);
  };

  WT.card = (opts = {}) => {
    const w = opts.w || 358;
    const padding = opts.padding == null ? 14 : opts.padding;
    const gap = opts.gap == null ? 8 : opts.gap;
    const innerW = w - padding * 2;
    let head = null;
    if (opts.headerRight) {
      const titleW = innerW - opts.headerRight.w - 8;
      const left = WT.vstack(
        [
          opts.title
            ? WT.textBlock(opts.title, {
                w: titleW,
                size: opts.titleSize || 13,
                weight: 700,
                color: opts.titleColor || C.ink,
                lh: 18,
              })
            : null,
          opts.subtitle
            ? WT.textBlock(opts.subtitle, {
                w: titleW,
                size: 9.5,
                weight: 400,
                color: C.muted,
                lh: 14,
              })
            : null,
        ],
        3
      );
      head = WT.rowBetween(left, opts.headerRight, innerW);
    } else if (opts.title || opts.subtitle) {
      head = WT.vstack(
        [
          opts.title
            ? WT.textBlock(opts.title, {
                w: innerW,
                size: opts.titleSize || 13,
                weight: 700,
                color: opts.titleColor || C.ink,
                lh: 18,
              })
            : null,
          opts.subtitle
            ? WT.textBlock(opts.subtitle, {
                w: innerW,
                size: 9.5,
                weight: 400,
                color: C.muted,
                lh: 14,
              })
            : null,
        ],
        3
      );
    }
    const children = (opts.children || []).filter(Boolean);
    const content = WT.vstack([head, ...children].filter(Boolean), gap);
    const h = content.h + padding * 2;
    let svg = WT.rect(0, 0, w, h, {
      fill: opts.fill || C.paper,
      stroke: opts.stroke || C.line,
      rx: opts.radius == null ? 16 : opts.radius,
    });
    if (opts.accent) {
      svg += WT.rect(0, padding, 3.5, Math.max(18, h - padding * 2), {
        fill: opts.accent,
        rx: 2,
      });
    }
    svg += `<g transform="translate(${padding},${padding})">${content.svg}</g>`;
    return WT.block(w, h, svg);
  };

  WT.statCard = (label, value, note, w = 171, opts = {}) => {
    const h = opts.h || 84;
    const tone = opts.tone ? WT.tone(opts.tone) : null;
    let svg = WT.rect(0, 0, w, h, {
      fill: tone ? tone.bg : C.paper,
      stroke: tone ? tone.border : C.line,
      rx: 14,
    });
    svg += WT.text(12, 20, label, { size: 9, weight: 600, color: tone ? tone.text : C.muted });
    svg += WT.text(12, 49, value, {
      size: opts.valueSize || 24,
      weight: 800,
      color: tone ? tone.text : C.ink,
    });
    if (note) svg += WT.text(12, 68, note, { size: 8, weight: 400, color: tone ? tone.text : C.muted });
    return WT.block(w, h, svg);
  };

  WT.statGrid = (items, w = 358, cols = 2, opts = {}) =>
    WT.grid(
      items.map(
        (item) => (colW) =>
          WT.statCard(item[0], item[1], item[2], colW, { tone: item[3], valueSize: opts.valueSize })
      ),
      w,
      cols,
      8
    );

  WT.listCard = (items, w = 358, opts = {}) => {
    const innerW = w - (opts.plain ? 0 : 24);
    const rows = items.map((item, index) => {
      const right = item.right ? WT.badge(item.right, item.tone || 'neutral') : null;
      const icon = WT.block(
        28,
        28,
        WT.circle(14, 14, 14, { fill: C.lineSoft, stroke: C.line }) +
          WT.icon(item.icon || 'info', 7, 7, 14, C.muted)
      );
      const textW = innerW - 28 - 10 - (right ? right.w + 8 : 0);
      const text = WT.vstack(
        [
          WT.textBlock(item.title, { w: textW, size: 11, weight: 700, color: C.ink, lh: 15 }),
          item.meta
            ? WT.textBlock(item.meta, { w: textW, size: 8.5, weight: 400, color: C.muted, lh: 12 })
            : null,
        ],
        2
      );
      const left = WT.hstack([icon, text], 8, 'center');
      const row = right ? WT.rowBetween(left, right, innerW) : left;
      const svg =
        `<g>${row.svg}</g>` +
        (index < items.length - 1
          ? WT.line(0, 47, innerW, 47, { stroke: C.lineSoft, sw: 1 })
          : '');
      return WT.block(innerW, 48, svg);
    });
    if (opts.plain) {
      return WT.vstack(rows, 0);
    }
    return WT.card({
      w,
      children: rows,
      padding: 12,
      gap: 0,
      title: opts.title,
      subtitle: opts.subtitle,
      headerRight: opts.headerRight,
    });
  };

  WT.field = (label, placeholder, w = 171, opts = {}) => {
    const labelH = 12;
    const inputH = opts.area ? 76 : 44;
    const h = labelH + 5 + inputH;
    let svg = WT.text(0, 9, String(label).toUpperCase(), {
      size: 8,
      weight: 700,
      color: C.muted,
      letter: '0.06em',
    });
    svg += WT.rect(0, labelH + 5, w, inputH, {
      fill: opts.error ? '#FFF8F7' : C.paper,
      stroke: opts.error ? C.red : C.line,
      rx: 10,
    });
    const textY = labelH + 5 + (opts.area ? 16 : 27);
    if (opts.icon && !opts.area) {
      svg += WT.icon(opts.icon, 12, labelH + 5 + inputH / 2 - 8, 16, C.faint);
    }
    svg += WT.text(opts.icon && !opts.area ? 36 : 11, textY, placeholder, {
      size: 10,
      weight: 400,
      color: C.faint,
    });
    if (opts.select) {
      svg += WT.icon('chevronDown', w - 24, labelH + 5 + inputH / 2 - 7, 14, C.faint);
    }
    if (opts.error) {
      svg += WT.text(0, h + 11, opts.error, { size: 8, weight: 500, color: C.red });
      return WT.block(w, h + 14, svg);
    }
    return WT.block(w, h, svg);
  };

  WT.formGrid = (fields, w = 358, cols = 2) =>
    WT.grid(
      fields.map((factory) => (colW) => factory(colW)),
      w,
      cols,
      8
    );

  WT.tabs = (items, w = 358, active = 0) => {
    const tabW = w / items.length;
    let svg = WT.line(0, 35, w, 35, { stroke: C.line, sw: 1 });
    items.forEach((item, index) => {
      const label = typeof item === 'string' ? item : item.label;
      const count = typeof item === 'string' ? '' : item.count;
      const isActive = index === active;
      svg += WT.text(tabW * index + tabW / 2, 22, count ? `${label} ${count}` : label, {
        size: 9.5,
        weight: isActive ? 700 : 600,
        color: isActive ? C.waterDark : C.muted,
        anchor: 'middle',
      });
      if (isActive) {
        svg += WT.rect(tabW * index + 10, 33, tabW - 20, 2.5, { fill: C.water, rx: 1.25 });
      }
    });
    return WT.block(w, 36, svg);
  };

  WT.segmented = (items, w = 358, active = 0) => {
    const h = 38;
    let svg = WT.rect(0, 0, w, h, { fill: C.lineSoft, stroke: C.line, rx: 11 });
    const itemW = (w - 4) / items.length;
    items.forEach((item, index) => {
      if (index === active) {
        svg += WT.rect(2 + index * itemW, 2, itemW, h - 4, {
          fill: C.paper,
          stroke: C.line,
          rx: 9,
        });
      }
      svg += WT.text(2 + index * itemW + itemW / 2, 24, item, {
        size: 9,
        weight: index === active ? 700 : 600,
        color: index === active ? C.waterDark : C.muted,
        anchor: 'middle',
      });
    });
    return WT.block(w, h, svg);
  };

  WT.search = (w = 358, placeholder = 'Search') => {
    const h = 42;
    const svg =
      WT.rect(0, 0, w, h, { fill: C.paper, stroke: C.line, rx: 11 }) +
      WT.icon('search', 12, 13, 16, C.faint) +
      WT.text(36, 26, placeholder, { size: 10, weight: 400, color: C.faint });
    return WT.block(w, h, svg);
  };

  WT.map = (w = 358, h = 180, pins = []) => {
    const clip = WT.uid('map');
    let inner = WT.rect(0, 0, w, h, { fill: '#EAF3F8' });
    for (let x = 0; x <= w; x += 24) inner += WT.line(x, 0, x, h, { stroke: '#DDEAF2', sw: 1 });
    for (let y = 0; y <= h; y += 24) inner += WT.line(0, y, w, y, { stroke: '#DDEAF2', sw: 1 });
    inner += WT.line(-20, h * 0.62, w + 20, h * 0.48, { stroke: '#D2E1EB', sw: 11, cap: 'round' });
    inner += WT.line(w * 0.42, -20, w * 0.55, h + 20, { stroke: '#D2E1EB', sw: 9, cap: 'round' });
    pins.forEach((pin) => {
      const color =
        pin.tone === 'safe'
          ? C.green
          : pin.tone === 'caution'
            ? '#D99A1C'
            : pin.tone === 'danger'
              ? C.red
              : C.water;
      inner += WT.circle(pin.x * w, pin.y * h, 5, { fill: color, stroke: C.white, sw: 2 });
    });
    inner +=
      WT.rect(10, h - 30, 124, 20, { fill: 'rgba(255,255,255,.92)', stroke: C.line, rx: 6 }) +
      WT.text(18, h - 16, 'Barangay San Isidro', { size: 7.5, weight: 600, color: C.muted });
    inner +=
      WT.rect(w - 38, 10, 26, 26, { fill: C.paper, stroke: C.line, rx: 7 }) +
      WT.text(w - 25, 27, '+', { size: 16, weight: 600, color: C.muted, anchor: 'middle' });
    return WT.block(
      w,
      h,
      `<clipPath id="${clip}"><rect x="0" y="0" width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#${clip})">${inner}</g><rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="none" stroke="${C.line}"/>`
    );
  };

  WT.chart = (w = 358, h = 120, values = [], tones = []) => {
    const pad = 10;
    const max = Math.max(...values, 1);
    const innerW = w - pad * 2;
    const gap = 4;
    const barW = (innerW - gap * (values.length - 1)) / values.length;
    let svg = WT.rect(0, 0, w, h, { fill: C.lineSoft, stroke: C.line, rx: 10 });
    [0.25, 0.5, 0.75].forEach((p) => {
      svg += WT.line(pad, h * p, w - pad, h * p, { stroke: '#E3EBF2', sw: 1 });
    });
    values.forEach((value, index) => {
      const tone = tones[index] || (index === values.length - 1 ? 'active' : '');
      const color =
        tone === 'safe'
          ? C.green
          : tone === 'caution'
            ? '#D99A1C'
            : tone === 'danger'
              ? C.red
              : tone === 'active'
                ? C.water
                : '#C7D7E3';
      const barH = Math.max(6, (value / max) * (h - 24));
      const x = pad + index * (barW + gap);
      const y = h - 8 - barH;
      svg += WT.rect(x, y, barW, barH, { fill: color, rx: 3 });
    });
    return WT.block(w, h, svg);
  };

  WT.table = (w = 1152, headers = [], rows = [], opts = {}) => {
    const rowH = opts.rowH || 38;
    const headerH = 30;
    const h = headerH + rows.length * rowH + 2;
    const clip = WT.uid('table');
    const weights = opts.widths || headers.map((_, index) => (index === 0 ? 1.6 : 1));
    const total = weights.reduce((a, b) => a + b, 0);
    const widths = weights.map((weight) => (weight / total) * w);
    const xs = widths.map((_, index) => widths.slice(0, index).reduce((a, b) => a + b, 0));
    let inner = WT.rect(0, 0, w, h, { fill: C.paper });
    inner += WT.rect(0, 0, w, headerH, { fill: C.lineSoft });
    headers.forEach((header, index) => {
      inner += WT.text(xs[index] + 10, 19, String(header).toUpperCase(), {
        size: 7.5,
        weight: 700,
        color: C.faint,
        letter: '0.05em',
      });
    });
    rows.forEach((row, rowIndex) => {
      const y = headerH + rowIndex * rowH;
      if (rowIndex > 0) inner += WT.line(0, y, w, y, { stroke: C.lineSoft, sw: 1 });
      row.forEach((cell, colIndex) => {
        const x = xs[colIndex] + 10;
        if (cell && typeof cell === 'object') {
          if (cell.badge) {
            inner += `<g transform="translate(${x},${y + (rowH - 20) / 2})">${WT.badge(cell.badge, cell.tone || 'neutral').svg}</g>`;
          } else {
            if (cell.title) {
              inner += WT.text(x, y + 18, cell.title, { size: 9.5, weight: 700, color: C.ink });
            }
            if (cell.sub) {
              inner += WT.text(x, y + 30, cell.sub, { size: 7.5, weight: 400, color: C.muted });
            }
            if (cell.text && !cell.title) {
              inner += WT.text(x, y + rowH / 2 + 3.5, cell.text, {
                size: 9,
                weight: 400,
                color: C.text,
              });
            }
          }
        } else {
          inner += WT.text(x, y + rowH / 2 + 3.5, cell == null ? '' : String(cell), {
            size: 9,
            weight: 400,
            color: C.text,
          });
        }
      });
    });
    return WT.block(
      w,
      h,
      `<clipPath id="${clip}"><rect x="0" y="0" width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#${clip})">${inner}</g><rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="none" stroke="${C.line}"/>`
    );
  };

  WT.timeline = (items, w = 358) => {
    const rowH = 38;
    const h = items.length * rowH;
    let svg = WT.line(6, 10, 6, h - 14, { stroke: C.line, sw: 1.5 });
    items.forEach((item, index) => {
      const y = index * rowH;
      const done = item.done !== false;
      svg += WT.circle(6, y + 10, 5, {
        fill: done ? C.water : C.paper,
        stroke: done ? C.water : C.line,
        sw: 1.5,
      });
      svg += WT.text(20, y + 14, item.title, {
        size: 10,
        weight: 700,
        color: C.ink,
      });
      if (item.meta) {
        svg += WT.text(20, y + 27, item.meta, {
          size: 8.5,
          weight: 400,
          color: C.muted,
        });
      }
    });
    return WT.block(w, h, svg);
  };

  WT.stepper = (items, w = 358, current = 0) => {
    const h = 52;
    const stepW = w / items.length;
    let svg = '';
    for (let i = 0; i < items.length - 1; i++) {
      svg += WT.line(
        stepW * i + stepW / 2,
        14,
        stepW * (i + 1) + stepW / 2,
        14,
        { stroke: i < current ? C.water : C.line, sw: 1.5 }
      );
    }
    items.forEach((label, index) => {
      const cx = stepW * index + stepW / 2;
      const done = index < current;
      const active = index === current;
      svg += WT.circle(cx, 14, 8, {
        fill: done ? C.water : active ? C.waterSoft : C.paper,
        stroke: done || active ? C.water : C.line,
        sw: 1.5,
      });
      svg += WT.text(cx, 17.5, done ? '✓' : String(index + 1), {
        size: 7,
        weight: 800,
        color: done ? C.white : active ? C.waterDark : C.faint,
        anchor: 'middle',
      });
      svg += WT.text(cx, 40, label, {
        size: 7.5,
        weight: done || active ? 700 : 500,
        color: done || active ? C.ink : C.faint,
        anchor: 'middle',
      });
    });
    return WT.block(w, h, svg);
  };

  WT.checklist = (items, w = 358) => {
    const rowH = 44;
    const h = items.length * rowH;
    let svg = '';
    items.forEach((item, index) => {
      const y = index * rowH;
      svg += WT.text(0, y + 15, item.label, { size: 10, weight: 700, color: C.ink });
      if (item.sub) svg += WT.text(0, y + 28, item.sub, { size: 8.5, weight: 400, color: C.muted });
      const pills = [
        { label: 'Pass', tone: 'safe', w: 34 },
        { label: 'Fail', tone: 'danger', w: 32 },
        { label: 'N/A', tone: 'neutral', w: 28 },
      ];
      let px = w - 34 - 32 - 28 - 8;
      pills.forEach((pill) => {
        const active = item.status === pill.label.toLowerCase();
        const t = WT.tone(active ? pill.tone : 'neutral');
        svg += WT.rect(px, y + 10, pill.w, 20, {
          fill: active ? t.bg : C.paper,
          stroke: active ? t.border : C.line,
          rx: 6,
        });
        svg += WT.text(px + pill.w / 2, y + 24, pill.label, {
          size: 6.8,
          weight: 800,
          color: active ? t.text : C.faint,
          anchor: 'middle',
        });
        px += pill.w + 4;
      });
      if (index < items.length - 1) svg += WT.line(0, y + rowH - 1, w, y + rowH - 1, { stroke: C.lineSoft });
    });
    return WT.block(w, h, svg);
  };

  WT.scoreCard = (value, w = 358, opts = {}) => {
    const h = opts.h || 100;
    const tone = opts.tone || 'safe';
    const color = tone === 'danger' ? C.red : tone === 'caution' ? '#D99A1C' : C.green;
    const r = 30;
    const circ = 2 * Math.PI * r;
    const dash = (value / 100) * circ;
    let svg = WT.rect(0, 0, w, h, {
      fill: WT.tone(tone).bg,
      stroke: WT.tone(tone).border,
      rx: 16,
    });
    svg += WT.circle(54, h / 2, r, { stroke: C.lineSoft, sw: 8 });
    svg += `<circle cx="54" cy="${h / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 54 ${h / 2})"/>`;
    svg += WT.text(54, h / 2 + 7, String(value), {
      size: 19,
      weight: 800,
      color: WT.tone(tone).text,
      anchor: 'middle',
    });
    svg += WT.text(102, h / 2 - 6, opts.title || 'Sanitation score', {
      size: 13,
      weight: 700,
      color: WT.tone(tone).text,
    });
    svg += WT.text(102, h / 2 + 12, opts.subtitle || 'Last survey: 12 Sep 2026', {
      size: 9,
      weight: 400,
      color: WT.tone(tone).text,
      opacity: 0.8,
    });
    return WT.block(w, h, svg);
  };

  WT.photoGrid = (w = 358, count = 2) => {
    const gap = 6;
    const cellW = (w - gap * 2) / 3;
    const h = 64;
    let svg = '';
    for (let i = 0; i < 3; i++) {
      const x = i * (cellW + gap);
      if (i < count) {
        svg += WT.rect(x, 0, cellW, h, { fill: '#E9EFF5', stroke: C.line, rx: 9 });
        svg += WT.icon('camera', x + cellW / 2 - 9, h / 2 - 9, 18, C.faint);
      } else {
        svg += WT.rect(x, 0, cellW, h, {
          fill: C.lineSoft,
          stroke: C.line,
          rx: 9,
          dash: '4 4',
        });
        svg += WT.icon('camera', x + cellW / 2 - 9, h / 2 - 16, 18, C.faint);
        svg += WT.text(x + cellW / 2, h / 2 + 14, 'Add photo', {
          size: 7,
          weight: 600,
          color: C.muted,
          anchor: 'middle',
        });
      }
    }
    return WT.block(w, h, svg);
  };

  WT.camera = (w = 358, h = 220) => {
    let svg = WT.rect(0, 0, w, h, { fill: '#0B1F33', rx: 16 });
    svg += WT.rect(0, 0, w, h, { fill: 'none', stroke: '#24445C', rx: 16 });
    const fw = Math.min(210, w - 80);
    const fh = 116;
    const fx = (w - fw) / 2;
    const fy = 42;
    svg += WT.rect(fx, fy, fw, fh, { fill: 'none', stroke: 'rgba(255,255,255,.65)', rx: 12 });
    const corner = (x, y, sx, sy) => {
      svg += WT.line(x, y, x + sx * 18, y, { stroke: C.water, sw: 3, cap: 'round' });
      svg += WT.line(x, y, x, y + sy * 18, { stroke: C.water, sw: 3, cap: 'round' });
    };
    corner(fx, fy, 1, 1);
    corner(fx + fw, fy, -1, 1);
    corner(fx, fy + fh, 1, -1);
    corner(fx + fw, fy + fh, -1, -1);
    svg += WT.line(fx + 14, fy + fh / 2, fx + fw - 14, fy + fh / 2, {
      stroke: C.water,
      sw: 2,
      opacity: 0.9,
    });
    svg += WT.icon('qr', w / 2 - 18, fy + fh / 2 - 18, 36, 'rgba(255,255,255,.35)', 1.4);
    svg += WT.text(w / 2, h - 26, 'Point the camera at the source sticker', {
      size: 9,
      weight: 500,
      color: 'rgba(255,255,255,.72)',
      anchor: 'middle',
    });
    return WT.block(w, h, svg);
  };

  WT.smsCard = (w = 358, text = 'No data? Text the barangay hotline.') => {
    const h = 58;
    const clip = WT.uid('sms');
    let svg = WT.rect(0, 0, w, h, {
      fill: C.lineSoft,
      stroke: C.line,
      rx: 12,
      dash: '5 4',
    });
    svg += WT.icon('message', 12, 12, 16, C.waterDark);
    const lines = WT.wrap(text, Math.floor((w - 50) / 5.4)).slice(0, 2);
    lines.forEach((line, index) => {
      svg += WT.text(36, 21 + index * 13, line, {
        size: 8.5,
        weight: 400,
        color: C.muted,
      });
    });
    svg += WT.text(36, 47, '0917 000 0000', { size: 8.5, weight: 800, color: C.ink });
    svg += WT.text(w - 12, 47, 'Open SMS →', {
      size: 8.5,
      weight: 700,
      color: C.waterDark,
      anchor: 'end',
    });
    return WT.block(w, h, svg);
  };

  WT.notice = (text, tone = 'info', w = 358) => {
    const t = WT.tone(tone);
    const lines = WT.wrap(text, Math.floor((w - 46) / 5.2)).slice(0, 3);
    const h = Math.max(42, 18 + lines.length * 13);
    let svg = WT.rect(0, 0, w, h, { fill: t.bg, stroke: t.border, rx: 11 });
    svg += WT.icon(tone === 'danger' ? 'alert' : tone === 'safe' ? 'check' : 'info', 12, 12, 16, t.text);
    lines.forEach((line, index) => {
      svg += WT.text(36, 22 + index * 13, line, {
        size: 8.5,
        weight: 500,
        color: t.text,
      });
    });
    return WT.block(w, h, svg);
  };

  WT.heroCard = (opts = {}) => {
    const w = opts.w || 358;
    const tone = opts.tone || 'caution';
    const t = WT.tone(tone);
    const h = opts.h || 104;
    let svg = WT.rect(0, 0, w, h, { fill: t.bg, stroke: t.border, rx: 16 });
    svg += WT.badge(opts.eyebrow || 'Advisory', tone, { size: 7.5, h: 18 }).svg;
    svg = svg.replace('<rect', '<rect'); // keep badge at origin
    // Re-draw badge in place
    svg = WT.rect(0, 0, w, h, { fill: t.bg, stroke: t.border, rx: 16 });
    const badge = WT.badge(opts.eyebrow || 'Advisory', tone, { size: 7.5, h: 18 });
    svg += `<g transform="translate(14,12)">${badge.svg}</g>`;
    svg += WT.text(14, 47, opts.title || 'Advisory title', {
      size: 13.5,
      weight: 800,
      color: t.text,
    });
    const bodyLines = WT.wrap(opts.body || '', Math.floor((w - 28) / 5.4)).slice(0, 2);
    bodyLines.forEach((line, index) => {
      svg += WT.text(14, 64 + index * 13, line, {
        size: 9,
        weight: 400,
        color: t.text,
        opacity: 0.85,
      });
    });
    if (opts.link) {
      svg += WT.text(14, h - 12, opts.link, {
        size: 9,
        weight: 700,
        color: t.text,
      });
    }
    return WT.block(w, h, svg);
  };

  WT.pulseGrid = (w = 358, selected = 0) => {
    const gap = 8;
    const cellW = (w - gap) / 2;
    const options = [
      ['check', 'Clear', 'Looks normal'],
      ['cloud', 'Cloudy', 'Milky or brown'],
      ['water', 'Bad taste / smell', 'Chlorine or earthy'],
      ['alert', 'No supply', 'Tap is dry'],
    ];
    const cells = options.map(([icon, title, sub], index) => {
      const x = (index % 2) * (cellW + gap);
      const y = Math.floor(index / 2) * (74 + gap);
      const active = index === selected;
      let svg = WT.rect(x, y, cellW, 74, {
        fill: active ? C.waterSoft : C.paper,
        stroke: active ? C.water : C.line,
        rx: 12,
      });
      svg += WT.icon(icon, x + 12, y + 12, 17, active ? C.waterDark : C.muted);
      svg += WT.text(x + 12, y + 43, title, {
        size: 10.5,
        weight: 700,
        color: C.ink,
      });
      svg += WT.text(x + 12, y + 58, sub, {
        size: 8,
        weight: 400,
        color: C.muted,
      });
      return svg;
    });
    return WT.block(w, 156, cells.join(''));
  };

  WT.quickGrid = (items, w = 358, cols = 2) => {
    const gap = 8;
    const cellW = (w - gap * (cols - 1)) / cols;
    const cellH = 68;
    const rows = Math.ceil(items.length / cols);
    let svg = '';
    items.forEach((item, index) => {
      const x = (index % cols) * (cellW + gap);
      const y = Math.floor(index / cols) * (cellH + gap);
      svg += WT.rect(x, y, cellW, cellH, { fill: C.paper, stroke: C.line, rx: 12 });
      svg += WT.icon(item.icon, x + 12, y + 12, 17, C.waterDark);
      svg += WT.text(x + 12, y + 43, item.title, { size: 9.5, weight: 700, color: C.ink });
      svg += WT.text(x + 12, y + 57, item.sub, { size: 7.5, weight: 400, color: C.muted });
    });
    return WT.block(w, rows * cellH + (rows - 1) * gap, svg);
  };

  WT.profileHeader = (initials, name, meta, badgeLabel, w = 358) => {
    const avatar = WT.avatar(initials, 52);
    const textW = w - 62 - (badgeLabel ? 70 : 0);
    const text = WT.vstack(
      [
        WT.textBlock(name, { w: textW, size: 16, weight: 800, color: C.ink, lh: 20 }),
        WT.textBlock(meta, { w: textW, size: 9, weight: 400, color: C.muted, lh: 13 }),
      ],
      2
    );
    const left = WT.hstack([avatar, text], 10, 'center');
    return badgeLabel
      ? WT.rowBetween(left, WT.badge(badgeLabel, 'safe'), w)
      : left;
  };

  WT.settingsRow = (label, value, w = 358, tone = '') => {
    const h = 36;
    let svg = WT.text(0, 22, label, { size: 10.5, weight: 500, color: C.ink });
    svg += WT.text(w, 22, value, {
      size: 10,
      weight: tone ? 700 : 500,
      color: tone === 'danger' ? C.red : tone === 'info' ? C.waterDark : C.muted,
      anchor: 'end',
    });
    svg += WT.line(0, h - 1, w, h - 1, { stroke: C.lineSoft });
    return WT.block(w, h, svg);
  };

  WT.emptyState = (icon, title, body, w = 358) => {
    const h = 132;
    let svg = WT.rect(0, 0, w, h, {
      fill: C.lineSoft,
      stroke: C.line,
      rx: 14,
      dash: '5 4',
    });
    svg += WT.icon(icon, w / 2 - 15, 26, 30, C.faint);
    svg += WT.text(w / 2, 78, title, {
      size: 12,
      weight: 800,
      color: C.ink,
      anchor: 'middle',
    });
    const lines = WT.wrap(body, Math.floor((w - 40) / 5.2)).slice(0, 2);
    lines.forEach((line, index) => {
      svg += WT.text(w / 2, 96 + index * 13, line, {
        size: 8.5,
        weight: 400,
        color: C.muted,
        anchor: 'middle',
      });
    });
    return WT.block(w, h, svg);
  };

  WT.divider = (w = 358) => WT.block(w, 1, WT.line(0, 0.5, w, 0.5, { stroke: C.line }));

  WT.legend = (items, w = 358) => {
    const h = 16;
    let x = 0;
    let svg = '';
    items.forEach((item) => {
      svg += WT.circle(x + 4, 8, 4, { fill: item.color });
      svg += WT.text(x + 12, 11, item.label, {
        size: 8,
        weight: 500,
        color: C.muted,
      });
      x += 12 + item.label.length * 4.6 + 14;
    });
    return WT.block(w, h, svg);
  };

  WT.checkRow = (label, checked = true, w = 342) => {
    const h = 22;
    let svg = WT.rect(0, 2, 16, 16, {
      fill: checked ? C.water : C.paper,
      stroke: checked ? C.water : C.line,
      rx: 4,
    });
    if (checked) svg += WT.icon('check', 2, 4, 12, C.white, 2.4);
    const lines = WT.wrap(label, Math.floor((w - 26) / 5.2));
    lines.forEach((line, index) => {
      svg += WT.text(26, 14 + index * 13, line, {
        size: 9.5,
        weight: 400,
        color: C.muted,
      });
    });
    return WT.block(w, Math.max(h, lines.length * 13 + 6), svg);
  };

  WT.otpRow = (w = 342) => {
    const gap = 8;
    const cellW = (w - gap * 5) / 6;
    const h = 54;
    let svg = '';
    for (let i = 0; i < 6; i++) {
      const x = i * (cellW + gap);
      svg += WT.rect(x, 0, cellW, h, {
        fill: C.paper,
        stroke: i === 5 ? C.water : C.line,
        rx: 11,
        sw: i === 5 ? 2 : 1,
      });
      svg += WT.text(x + cellW / 2, 34, String(i + 1), {
        size: 22,
        weight: 800,
        color: C.ink,
        anchor: 'middle',
      });
    }
    return WT.block(w, h, svg);
  };

  WT.miniFeature = (icon, title, sub, w = 108) => {
    const h = 86;
    let svg = WT.rect(0, 0, w, h, { fill: C.paper, stroke: C.line, rx: 13 });
    svg += WT.circle(22, 23, 13, { fill: C.waterSoft });
    svg += WT.icon(icon, 14, 15, 16, C.waterDark);
    svg += WT.text(10, 52, title, { size: 10.5, weight: 800, color: C.ink });
    const lines = WT.wrap(sub, Math.floor((w - 20) / 4.4)).slice(0, 2);
    lines.forEach((line, index) => {
      svg += WT.text(10, 66 + index * 11, line, {
        size: 7.5,
        weight: 400,
        color: C.muted,
      });
    });
    return WT.block(w, h, svg);
  };

  WT.incidentCard = (title, meta, status, tone = 'info', w = 358) => {
    const h = 84;
    let svg = WT.rect(0, 0, w, h, { fill: C.paper, stroke: C.line, rx: 14 });
    const badge = WT.badge(status, tone);
    svg += `<g transform="translate(${w - 12 - badge.w},12)">${badge.svg}</g>`;
    const titleW = w - 24 - badge.w - 8;
    const titleLines = WT.wrap(title, Math.floor(titleW / 6.2)).slice(0, 2);
    titleLines.forEach((line, index) => {
      svg += WT.text(12, 24 + index * 15, line, {
        size: 11,
        weight: 700,
        color: C.ink,
      });
    });
    svg += WT.text(12, 62, meta, { size: 8, weight: 400, color: C.muted });
    svg += WT.text(w - 12, 70, 'Open →', {
      size: 8,
      weight: 700,
      color: C.waterDark,
      anchor: 'end',
    });
    return WT.block(w, h, svg);
  };

  WT.sourceCard = (name, meta, status, note, tone = 'safe', w = 358) => {
    const h = 88;
    let svg = WT.rect(0, 0, w, h, { fill: C.paper, stroke: C.line, rx: 14 });
    const badge = WT.badge(status, tone);
    svg += `<g transform="translate(${w - 12 - badge.w},12)">${badge.svg}</g>`;
    svg += WT.text(12, 24, name, { size: 11.5, weight: 700, color: C.ink });
    svg += WT.text(12, 40, meta, { size: 8, weight: 400, color: C.muted });
    svg += WT.line(12, 52, w - 12, 52, { stroke: C.lineSoft });
    svg += WT.text(12, 69, note, { size: 8.5, weight: 500, color: C.text });
    svg += WT.text(w - 12, 80, 'Open →', {
      size: 8,
      weight: 700,
      color: C.waterDark,
      anchor: 'end',
    });
    return WT.block(w, h, svg);
  };

  WT.stationCard = (name, meta, status, tone, price, note, w = 358) => {
    const h = 90;
    let svg = WT.rect(0, 0, w, h, { fill: C.paper, stroke: C.line, rx: 14 });
    const badge = WT.badge(status, tone);
    svg += `<g transform="translate(${w - 12 - badge.w},12)">${badge.svg}</g>`;
    svg += WT.text(12, 24, name, { size: 11.5, weight: 700, color: C.ink });
    svg += WT.text(12, 40, meta, { size: 8, weight: 400, color: C.muted });
    svg += WT.text(12, 70, price, { size: 10, weight: 800, color: C.ink });
    svg += WT.text(w - 12, 70, note, {
      size: 8,
      weight: 400,
      color: C.muted,
      anchor: 'end',
    });
    return WT.block(w, h, svg);
  };

  WT.advisoryCard = (title, body, meta, tone = 'info', w = 358) => {
    const t = WT.tone(tone);
    const h = 86;
    let svg = WT.rect(0, 0, w, h, { fill: t.bg, stroke: t.border, rx: 14 });
    svg += WT.rect(0, 12, 3.5, h - 24, { fill: t.text, rx: 2 });
    svg += WT.text(14, 24, title, { size: 11, weight: 800, color: t.text });
    const lines = WT.wrap(body, Math.floor((w - 28) / 5.3)).slice(0, 2);
    lines.forEach((line, index) => {
      svg += WT.text(14, 42 + index * 12, line, {
        size: 8.5,
        weight: 400,
        color: t.text,
        opacity: 0.85,
      });
    });
    svg += WT.text(14, h - 12, meta, { size: 7.5, weight: 600, color: t.text, opacity: 0.75 });
    svg += WT.text(w - 12, h - 12, 'Read →', {
      size: 7.5,
      weight: 700,
      color: t.text,
      anchor: 'end',
    });
    return WT.block(w, h, svg);
  };

  WT.labelValue = (label, value, w = 171) => {
    const h = 36;
    const svg =
      WT.text(0, 9, String(label).toUpperCase(), {
        size: 7.5,
        weight: 700,
        color: C.faint,
        letter: '0.06em',
      }) +
      WT.text(0, 27, value, { size: 10, weight: 700, color: C.ink });
    return WT.block(w, h, svg);
  };

  WT.toolbar = (search, filters = [], actions = [], w = 1152) => {
    const searchBlock = WT.search(Math.min(320, w * 0.32), search);
    const filterBlock = filters.length ? WT.hstack(filters, 6, 'center') : null;
    const actionBlock = actions.length ? WT.hstack(actions, 8, 'center') : null;
    const left = WT.hstack([searchBlock, filterBlock].filter(Boolean), 12, 'center');
    const h = Math.max(left.h, actionBlock ? actionBlock.h : 0);
    let svg = `<g>${left.svg}</g>`;
    if (actionBlock) {
      svg += `<g transform="translate(${w - actionBlock.w},${(h - actionBlock.h) / 2})">${actionBlock.svg}</g>`;
    }
    return WT.block(w, h, svg);
  };

  WT.pagination = (text, pages = ['1', '2', '3', '…', '22'], w = 1152) => {
    const h = 32;
    let svg = WT.text(0, 20, text, { size: 8.5, weight: 500, color: C.muted });
    const pageW = 26;
    let x = w - pages.length * (pageW + 4) + 4;
    pages.forEach((page) => {
      const active = page === '1';
      svg += WT.rect(x, 0, pageW, 26, {
        fill: active ? C.water : C.paper,
        stroke: active ? C.water : C.line,
        rx: 7,
      });
      svg += WT.text(x + pageW / 2, 17, page, {
        size: 8,
        weight: active ? 800 : 600,
        color: active ? C.white : C.muted,
        anchor: 'middle',
      });
      x += pageW + 4;
    });
    return WT.block(w, h, svg);
  };

  WT.tableCard = (opts = {}) => {
    const w = opts.w || 1152;
    return WT.card({
      w,
      title: opts.title,
      subtitle: opts.subtitle,
      headerRight: opts.headerRight,
      padding: 14,
      gap: 10,
      children: [WT.table(w - 28, opts.headers || [], opts.rows || [], opts.tableOpts || {})],
    });
  };

  WT.toggle = (on = true, label = '', w = 358) => {
    const h = 30;
    let svg = '';
    if (label) svg += WT.text(0, 19, label, { size: 10, weight: 600, color: C.ink });
    const trackW = 40;
    const trackH = 22;
    const x = w - trackW;
    svg += WT.rect(x, 4, trackW, trackH, {
      fill: on ? C.water : C.line,
      stroke: on ? C.water : C.line,
      rx: 11,
    });
    svg += WT.circle(x + (on ? trackW - 11 : 11), 15, 8, { fill: C.white });
    return WT.block(w, h, svg);
  };

  WT.progress = (value, w = 358, tone = '') => {
    const color = tone === 'danger' ? C.red : tone === 'caution' ? '#D99A1C' : tone === 'safe' ? C.green : C.water;
    const h = 6;
    const svg =
      WT.rect(0, 0, w, h, { fill: C.lineSoft, rx: 3 }) +
      WT.rect(0, 0, Math.max(4, (value / 100) * w), h, { fill: color, rx: 3 });
    return WT.block(w, h, svg);
  };

  WT.scoreRing = (value, size = 58, tone = '') => {
    const color = tone === 'danger' ? C.red : tone === 'caution' ? '#D99A1C' : C.green;
    const r = size / 2 - 5;
    const circ = 2 * Math.PI * r;
    const dash = (value / 100) * circ;
    const svg =
      WT.circle(size / 2, size / 2, r, { stroke: C.lineSoft, sw: 6 }) +
      `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` +
      WT.text(size / 2, size / 2 + 5, String(value), {
        size: size * 0.28,
        weight: 800,
        color: C.ink,
        anchor: 'middle',
      });
    return WT.block(size, size, svg);
  };
})();


/* ==========================================================================
   WaterTrack Figma design generator · shells
   Mobile, auth and desktop shells. Each returns a complete SVG string.
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.statusBar = (w = 390) => {
    let svg = WT.text(20, 18, '9:41', { size: 9.5, weight: 700, color: C.muted });
    let x = w - 86;
    for (let i = 0; i < 4; i++) {
      const h = 3 + i * 2;
      svg += WT.rect(x + i * 4, 17 - h, 2.5, h, { fill: C.muted, rx: 1 });
    }
    svg += WT.text(x + 20, 17, '5G', { size: 7.5, weight: 700, color: C.muted });
    svg += WT.icon('wifi', x + 36, 8, 11, C.muted, 2);
    svg += WT.rect(x + 52, 9, 19, 10, { fill: 'none', stroke: C.muted, rx: 2.5, sw: 1 });
    svg += WT.rect(x + 54, 11, 12, 6, { fill: C.muted, rx: 1 });
    svg += WT.rect(x + 72, 12, 2, 4, { fill: C.muted, rx: 1 });
    return WT.block(w, 28, svg);
  };

  WT.appBar = (opts = {}) => {
    const w = opts.w || 390;
    const h = 56;
    let svg = WT.rect(0, 0, w, h, { fill: C.paper });
    svg += WT.line(0, h - 0.5, w, h - 0.5, { stroke: C.lineSoft });
    if (opts.back) {
      svg += WT.icon('arrowLeft', 16, 18, 20, C.ink);
      svg += WT.text(48, 25, opts.title || 'WaterTrack', {
        size: 13,
        weight: 800,
        color: C.ink,
      });
      svg += WT.text(48, 40, opts.subtitle || 'Barangay San Isidro', {
        size: 8,
        weight: 400,
        color: C.faint,
      });
    } else {
      svg += `<g transform="translate(16,13)">${WT.brandMark(30).svg}</g>`;
      svg += WT.text(54, 26, opts.title || 'WaterTrack', {
        size: 13,
        weight: 800,
        color: C.ink,
      });
      svg += WT.text(54, 41, opts.subtitle || 'Barangay San Isidro', {
        size: 8,
        weight: 400,
        color: C.faint,
      });
    }
    if (opts.bell !== false) {
      svg += WT.rect(w - 82, 13, 30, 30, { fill: C.paper, stroke: C.line, rx: 9 });
      svg += WT.icon('bell', w - 74, 21, 16, C.muted);
      if (opts.bell) {
        svg += WT.circle(w - 56, 17, 6, { fill: C.red, stroke: C.paper, sw: 1.5 });
        svg += WT.text(w - 56, 19.5, String(opts.bell), {
          size: 7,
          weight: 800,
          color: C.white,
          anchor: 'middle',
        });
      }
    }
    svg += `<g transform="translate(${w - 44},13)">${WT.avatar(opts.initials || 'JD', 30).svg}</g>`;
    return WT.block(w, h, svg);
  };

  WT.bottomNav = (active = 'home', role = 'resident') => {
    const w = 390;
    const h = 56;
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
    let svg = WT.rect(0, 0, w, h, { fill: C.paper });
    svg += WT.line(0, 0.5, w, 0.5, { stroke: C.line });
    items.forEach((item, index) => {
      const cx = 39 + index * 78;
      const isActive = item[0] === active;
      svg += WT.icon(item[2], cx - 8, 10, 16, isActive ? C.water : C.faint, isActive ? 2.2 : 1.8);
      svg += WT.text(cx, 39, item[1], {
        size: 7.5,
        weight: isActive ? 800 : 600,
        color: isActive ? C.waterDark : C.faint,
        anchor: 'middle',
      });
    });
    svg += WT.rect(165, 49, 60, 4, { fill: C.line, rx: 2 });
    return WT.block(w, h, svg);
  };

  WT.mobileShell = (opts = {}) => {
    const w = 390;
    const h = 844;
    const bodyBlocks = typeof opts.body === 'function' ? opts.body(358) : opts.body || [];
    const content = WT.vstack(bodyBlocks, opts.gap == null ? 12 : opts.gap);
    WT.lastShell = { type: 'mobile', contentHeight: content.h, maxHeight: 704 };
    const clip = WT.uid('mobile');
    let svg = WT.rect(0, 0, w, h, { fill: C.bg });
    svg += `<g transform="translate(0,0)">${WT.statusBar(w).svg}</g>`;
    svg += `<g transform="translate(0,28)">${WT.appBar({
      w,
      title: opts.title || 'WaterTrack',
      subtitle: opts.subtitle || 'Barangay San Isidro',
      active: opts.active,
      bell: opts.bell == null ? 3 : opts.bell,
      initials: opts.initials || 'JD',
      back: opts.back,
    }).svg}</g>`;
    svg += `<clipPath id="${clip}"><rect x="0" y="84" width="${w}" height="704"/></clipPath>`;
    svg += `<g clip-path="url(#${clip})"><g transform="translate(16,96)">${content.svg}</g></g>`;
    if (opts.footer !== false) {
      svg += `<g transform="translate(0,788)">${WT.bottomNav(opts.active || 'home', opts.role || 'resident').svg}</g>`;
    } else {
      svg += WT.rect(0, 788, w, 56, { fill: C.paper });
      svg += WT.line(0, 788, w, 788, { stroke: C.line });
      svg += WT.rect(165, 834, 60, 4, { fill: C.line, rx: 2 });
    }
    return WT.svg(w, h, svg);
  };

  WT.authShell = (opts = {}) => {
    const w = 390;
    const h = 844;
    const bodyBlocks = typeof opts.body === 'function' ? opts.body(342) : opts.body || [];
    const content = WT.vstack(bodyBlocks, opts.gap == null ? 12 : opts.gap);
    WT.lastShell = { type: 'auth', contentHeight: content.h, maxHeight: 756 };
    const clip = WT.uid('auth');
    let svg = WT.rect(0, 0, w, h, { fill: C.paper });
    svg += WT.circle(336, -46, 190, { fill: C.waterSoft, opacity: 0.75 });
    svg += WT.circle(28, 790, 120, { fill: C.waterTint, opacity: 0.8 });
    svg += `<g transform="translate(0,0)">${WT.statusBar(w).svg}</g>`;
    svg += `<clipPath id="${clip}"><rect x="0" y="44" width="${w}" height="756"/></clipPath>`;
    svg += `<g clip-path="url(#${clip})"><g transform="translate(24,56)">${content.svg}</g></g>`;
    svg += WT.text(w / 2, 820, 'WaterTrack · Barangay San Isidro', {
      size: 8,
      weight: 500,
      color: C.faint,
      anchor: 'middle',
    });
    return WT.svg(w, h, svg);
  };

  WT.desktopSidebar = (active = 'Overview') => {
    const w = 240;
    const h = 900;
    const operations = [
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
    ];
    const admin = [
      ['Users', 'user'],
      ['Settings', 'settings'],
    ];
    let svg = WT.rect(0, 0, w, h, { fill: C.paper });
    svg += WT.line(w - 0.5, 0, w - 0.5, h, { stroke: C.line });
    svg += `<g transform="translate(20,24)">${WT.brandMark(32).svg}</g>`;
    svg += WT.text(62, 42, 'WaterTrack', { size: 13, weight: 800, color: C.ink });
    svg += WT.text(62, 56, 'Barangay console', { size: 8, weight: 400, color: C.faint });
    svg += WT.line(20, 78, w - 20, 78, { stroke: C.lineSoft });
    const drawItem = (label, icon, y) => {
      const isActive = label === active;
      let out = '';
      if (isActive) {
        out += WT.rect(12, y - 8, w - 24, 36, { fill: C.waterSoft, rx: 9 });
      }
      out += WT.icon(icon, 24, y + 2, 16, isActive ? C.waterDark : C.muted, isActive ? 2.1 : 1.8);
      out += WT.text(50, y + 16, label, {
        size: 10.5,
        weight: isActive ? 800 : 600,
        color: isActive ? C.waterDark : C.text,
      });
      if (label === 'Notifications') {
        out += WT.circle(w - 28, y + 6, 7, { fill: C.red });
        out += WT.text(w - 28, y + 9, '4', {
          size: 7,
          weight: 800,
          color: C.white,
          anchor: 'middle',
        });
      }
      return out;
    };
    svg += WT.text(24, 96, 'OPERATIONS', {
      size: 7.5,
      weight: 800,
      color: C.faint,
      letter: '0.09em',
    });
    operations.forEach(([label, icon], index) => {
      svg += drawItem(label, icon, 112 + index * 36);
    });
    svg += WT.text(24, 500, 'ADMINISTRATION', {
      size: 7.5,
      weight: 800,
      color: C.faint,
      letter: '0.09em',
    });
    admin.forEach(([label, icon], index) => {
      svg += drawItem(label, icon, 516 + index * 36);
    });
    svg += WT.line(20, 812, w - 20, 812, { stroke: C.lineSoft });
    svg += `<g transform="translate(20,830)">${WT.avatar('MS', 32, { fill: C.waterSoft }).svg}</g>`;
    svg += WT.text(62, 844, 'Maria Santos', { size: 9, weight: 700, color: C.ink });
    svg += WT.text(62, 857, 'Barangay Admin', { size: 7.5, weight: 400, color: C.faint });
    return WT.block(w, h, svg);
  };

  WT.desktopShell = (opts = {}) => {
    const w = 1440;
    const h = 900;
    const body = typeof opts.body === 'function' ? opts.body(1152) : opts.body;
    const content = body || WT.block(1152, 0, '');
    WT.lastShell = { type: 'desktop', contentHeight: content.h, maxHeight: 760 };
    const clip = WT.uid('desktop');
    let svg = WT.rect(0, 0, w, h, { fill: C.bg });
    svg += WT.desktopSidebar(opts.active || 'Overview').svg;
    svg += WT.text(264, 50, opts.title || 'Overview', {
      size: 24,
      weight: 800,
      color: C.ink,
    });
    svg += WT.text(264, 70, opts.subtitle || 'Barangay San Isidro · Monday, 26 October 2026', {
      size: 10.5,
      weight: 400,
      color: C.muted,
    });
    const actions = opts.actions || [];
    const actionsBlock = actions.length ? WT.hstack(actions, 8) : null;
    const avatar = WT.avatar('MS', 36);
    const bell = WT.iconButton('bell');
    const rightTotal = (actionsBlock ? actionsBlock.w + 8 : 0) + bell.w + 8 + avatar.w;
    const startX = 1416 - rightTotal;
    if (actionsBlock) {
      svg += `<g transform="translate(${startX},28)">${actionsBlock.svg}</g>`;
    }
    const bellX = 1416 - avatar.w - 8 - bell.w;
    svg += `<g transform="translate(${bellX},28)">${bell.svg}</g>`;
    svg += WT.circle(bellX + 28, 32, 6, { fill: C.red, stroke: C.paper, sw: 1.5 });
    svg += WT.text(bellX + 28, 34.5, '4', {
      size: 7,
      weight: 800,
      color: C.white,
      anchor: 'middle',
    });
    svg += `<g transform="translate(${1416 - avatar.w},28)">${avatar.svg}</g>`;
    svg += WT.line(264, 88, 1416, 88, { stroke: C.lineSoft });
    svg += `<clipPath id="${clip}"><rect x="264" y="104" width="1152" height="760"/></clipPath>`;
    svg += `<g clip-path="url(#${clip})"><g transform="translate(264,104)">${content.svg}</g></g>`;
    return WT.svg(w, h, svg);
  };
})();


/* ==========================================================================
   WaterTrack Figma design generator · public & auth screens
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'welcome',
      role: 'public',
      title: 'Welcome / onboarding',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const hero = WT.block(
              w,
              178,
              WT.circle(w / 2, 62, 46, { fill: C.waterSoft }) +
                `<g transform="translate(${w / 2 - 32},30)">${WT.brandMark(64).svg}</g>` +
                WT.text(w / 2, 142, 'Clean water.', {
                  size: 26,
                  weight: 800,
                  color: C.ink,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 170, 'Safer barangay.', {
                  size: 26,
                  weight: 800,
                  color: C.waterDark,
                  anchor: 'middle',
                })
            );
            const sub = WT.centeredText(
              'Report water problems, see advisories, and find safe sources in minutes.',
              { w, size: 10.5, color: C.muted, lh: 16 }
            );
            const features = WT.grid(
              [
                (cw) => WT.miniFeature('droplet', 'Pulse', 'One tap a day', cw),
                (cw) => WT.miniFeature('message', 'Report', 'Photo + location', cw),
                (cw) => WT.miniFeature('map', 'Find', 'Sources & stations', cw),
              ],
              w,
              3,
              8
            );
            return [
              hero,
              sub,
              features,
              WT.button('Get started', { w, icon: 'chevron' }),
              WT.button('I already have an account', { w, variant: 'secondary' }),
              WT.centeredRow(
                [WT.chip('English', true), WT.chip('Filipino'), WT.chip('Bisaya')],
                6,
                w
              ),
              WT.centeredText('By continuing you agree to the privacy notice (RA 10173).', {
                w,
                size: 7.5,
                color: C.faint,
                lh: 11,
              }),
            ];
          },
        }),
    },
    {
      id: 'login',
      role: 'public',
      title: 'Log in',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const brand = WT.hstack(
              [
                WT.brandMark(36),
                WT.vstack(
                  [
                    WT.textBlock('WaterTrack', { w: 200, size: 13, weight: 800, color: C.ink, lh: 16 }),
                    WT.textBlock('Barangay San Isidro', { w: 200, size: 8, color: C.faint, lh: 11 }),
                  ],
                  1
                ),
              ],
              10,
              'center'
            );
            const remember = WT.rowBetween(
              WT.textBlock('Remember me', { w: 150, size: 9, color: C.muted, lh: 12 }),
              WT.textBlock('Forgot password?', { w: 120, size: 9, color: C.waterDark, lh: 12 }),
              w
            );
            const demoLabel = WT.centeredText('OR TRY A DEMO ACCOUNT', {
              w,
              size: 7.5,
              weight: 700,
              color: C.faint,
              letter: '0.08em',
            });
            const signup = WT.centeredRow(
              [
                WT.textBlock('New here?', { w: 48, size: 8.5, color: C.muted, lh: 11 }),
                WT.textBlock('Create an account', { w: 100, size: 8.5, weight: 700, color: C.waterDark, lh: 11 }),
              ],
              3,
              w
            );
            return [
              brand,
              WT.titleBlock('Welcome back', 'Log in to report water problems and see barangay advisories.', {
                w,
                size: 24,
              }),
              WT.field('Mobile number or email', '0917 000 0000', w, { icon: 'phone' }),
              WT.field('Password', '••••••••', w, { icon: 'shield' }),
              remember,
              WT.button('Log in', { w }),
              WT.button('Use OTP instead', { w, variant: 'secondary', icon: 'message' }),
              WT.divider(w),
              demoLabel,
              WT.centeredRow([WT.chip('Admin'), WT.chip('BHW'), WT.chip('Resident')], 6, w),
              signup,
            ];
          },
        }),
    },
    {
      id: 'register',
      role: 'public',
      title: 'Create account',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Create account', null, { w: w - 80, size: 24 }),
              WT.badge('Step 1 of 2', 'info'),
              w
            );
            return [
              head,
              WT.textBlock('Residents can register now. BHW accounts need admin approval.', {
                w,
                size: 10,
                color: C.muted,
                lh: 15,
              }),
              WT.field('Full name', 'Juan dela Cruz', w, { icon: 'user' }),
              WT.field('Mobile number', '0917 000 0000', w, { icon: 'phone' }),
              WT.field('Email (optional)', 'juan@email.com', w, { icon: 'message' }),
              WT.field('Purok', 'Purok 1 – Mabini', w, { select: true }),
              WT.field('Household code (optional)', 'HH-P1-014', w),
              WT.field('Password', 'At least 8 characters', w, { icon: 'shield' }),
              WT.checkRow('I agree to the privacy notice and terms.', true, w),
              WT.button('Create account', { w }),
              WT.button('I already have an account', { w, variant: 'secondary' }),
            ];
          },
        }),
    },
    {
      id: 'otp',
      role: 'public',
      title: 'Verify OTP',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const resend = WT.rowBetween(
              WT.textBlock("Didn't get it?", { w: 120, size: 9, color: C.muted, lh: 12 }),
              WT.textBlock('Resend in 00:42', { w: 120, size: 9, weight: 700, color: C.waterDark, lh: 12 }),
              w
            );
            return [
              WT.titleBlock('Verify your number', null, { w, size: 24 }),
              WT.textBlock('We sent a 6-digit code to', { w, size: 10, color: C.muted, lh: 15 }),
              WT.textBlock('0917 000 0000', { w, size: 11, weight: 800, color: C.ink, lh: 15 }),
              WT.otpRow(w),
              resend,
              WT.button('Verify', { w }),
              WT.button('Change number', { w, variant: 'secondary' }),
              WT.notice('Demo mode: use 123456. The code is shown on screen, not sent by SMS.', 'info', w),
              WT.centeredText('Keep this code private. Barangay staff will never ask for it.', {
                w,
                size: 7.5,
                color: C.faint,
                lh: 11,
              }),
            ];
          },
        }),
    },
    {
      id: 'pending',
      role: 'public',
      title: 'Pending approval',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const hero = WT.block(
              w,
              170,
              WT.circle(w / 2, 46, 34, { fill: C.amberSoft }) +
                WT.icon('clock', w / 2 - 18, 28, 36, C.amber, 1.7) +
                WT.text(w / 2, 106, 'Waiting for approval', {
                  size: 20,
                  weight: 800,
                  color: C.ink,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 128, 'Your BHW account is pending.', {
                  size: 10,
                  weight: 500,
                  color: C.muted,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 144, 'The admin will review it in 1–2 working days.', {
                  size: 9,
                  weight: 400,
                  color: C.faint,
                  anchor: 'middle',
                })
            );
            const steps = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Account created',
                  meta: 'Mobile number verified',
                  right: 'Done',
                  tone: 'safe',
                },
                {
                  icon: 'clock',
                  title: 'Admin review',
                  meta: 'Barangay San Isidro',
                  right: 'In progress',
                  tone: 'caution',
                },
                {
                  icon: 'user',
                  title: 'Start field work',
                  meta: 'You will be notified',
                  right: 'Waiting',
                  tone: 'neutral',
                },
              ],
              w
            );
            return [
              hero,
              steps,
              WT.button('Back to login', { w }),
              WT.button('Call barangay hall', { w, variant: 'secondary', icon: 'phone' }),
              WT.notice('You can close the app. We will notify you when the account is approved.', 'info', w),
            ];
          },
        }),
    }
  );
})();


/* ==========================================================================
   WaterTrack Figma design generator · resident screens A
   Home, pulse, map, report flow, sources.
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'resident-home',
      role: 'resident',
      title: 'Home',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'WaterTrack',
          active: 'home',
          initials: 'JD',
          body: (w) => {
            const greeting = WT.rowBetween(
              WT.titleBlock('Good morning, Juan', 'Purok 1 – Mabini · Wednesday', {
                w: w - 58,
                size: 20,
              }),
              WT.badge('P1', 'info'),
              w
            );
            const pulse = WT.card({
              w,
              title: 'How is your water today?',
              subtitle: 'One tap helps the whole purok.',
              headerRight: WT.iconBlock('droplet', 20, C.water),
              children: [
                WT.pulseGrid(w - 28, 0),
                WT.textBlock('Last pulse: 8:10 AM · 12 households reported today', {
                  w: w - 28,
                  size: 8,
                  color: C.muted,
                  lh: 11,
                }),
              ],
            });
            const recent = WT.listCard(
              [
                {
                  icon: 'droplet',
                  title: 'Leaking pipe near purok hall',
                  meta: 'WT-2026-000123 · In progress',
                  right: 'Assigned',
                  tone: 'info',
                },
              ],
              w,
              {
                title: 'Your recent reports',
                headerRight: WT.textBlock('View all', {
                  w: 48,
                  size: 8,
                  weight: 700,
                  color: C.waterDark,
                  lh: 11,
                }),
              }
            );
            return [
              greeting,
              WT.heroCard({
                w,
                tone: 'danger',
                eyebrow: 'Emergency · 2h ago',
                title: 'Flood advisory: store safe water now',
                body: 'Heavy rain is expected tonight. Fill clean containers and move them above flood level.',
                link: 'Read advisory →',
                h: 100,
              }),
              pulse,
              WT.sectionTitle('Quick actions', w),
              WT.quickGrid(
                [
                  { icon: 'plus', title: 'Report a problem', sub: 'Leak, no water, dirty water' },
                  { icon: 'map', title: 'Open purok map', sub: 'Sources, stations, pins' },
                  { icon: 'droplet', title: 'Water sources', sub: 'See latest test results' },
                  { icon: 'cloud', title: 'Outage board', sub: 'Check ETA and updates' },
                ],
                w,
                2
              ),
              recent,
            ];
          },
        }),
    },
    {
      id: 'resident-pulse',
      role: 'resident',
      title: 'Water pulse / rate water',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Water pulse',
          active: 'pulse',
          initials: 'JD',
          back: true,
          body: (w) => {
            const chart = WT.card({
              w,
              title: 'Purok pulse · last 6h',
              headerRight: WT.badge('12 reports', 'info'),
              children: [
                WT.chart(w - 28, 112, [3, 5, 4, 8, 6, 10, 7, 12], [
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  'active',
                ]),
                WT.textBlock('3 households reported cloudy water. A BHW will check the nearest source.', {
                  w: w - 28,
                  size: 8,
                  color: C.muted,
                  lh: 11,
                }),
              ],
            });
            return [
              WT.titleBlock('How is your water today?', 'Choose the closest match. Add a note and photo next.', {
                w,
                size: 22,
              }),
              WT.pulseGrid(w, 0),
              WT.field('Add a note (optional)', 'e.g. Cloudy since this morning', w, { area: true }),
              chart,
              WT.button('Submit pulse', { w }),
              WT.centeredText('Your name is not shown on the purok map. One pulse per household per day.', {
                w,
                size: 7.5,
                color: C.faint,
                lh: 11,
              }),
            ];
          },
        }),
    },
    {
      id: 'resident-map',
      role: 'resident',
      title: 'Purok map',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Purok map',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const source = WT.sourceCard(
              'Mabini Deep Well',
              'Deep well · Purok 1 · 120 m away',
              'Safe',
              'Last test: 2 days ago · pH 7.2',
              'safe',
              w
            );
            return [
              WT.search(w, 'Search source, station or purok'),
              WT.chipRow(['All', 'Safe', 'Caution', 'Unsafe', 'Stations'], w, 0),
              WT.map(w, 235, [
                { x: 0.28, y: 0.38, tone: 'safe' },
                { x: 0.55, y: 0.28, tone: 'caution' },
                { x: 0.68, y: 0.62, tone: 'info' },
                { x: 0.42, y: 0.7, tone: 'danger' },
              ]),
              WT.legend(
                [
                  { label: 'Safe', color: C.green },
                  { label: 'Caution', color: '#D99A1C' },
                  { label: 'Unsafe', color: C.red },
                  { label: 'Station', color: C.water },
                ],
                w
              ),
              source,
              WT.hstack(
                [
                  WT.button('List view', { w: (w - 8) / 2, variant: 'secondary' }),
                  WT.button('My location', { w: (w - 8) / 2, icon: 'map' }),
                ],
                8
              ),
            ];
          },
        }),
    },
    {
      id: 'resident-report',
      role: 'resident',
      title: 'Report a problem',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Report a problem',
          active: 'report',
          initials: 'JD',
          back: true,
          gap: 10,
          body: (w) => {
            const contact = WT.hstack(
              [
                WT.textBlock('Reach me via', { w: 78, size: 9, color: C.muted, lh: 12 }),
                WT.chip('In-app', true),
                WT.chip('SMS'),
                WT.chip('Call'),
              ],
              6,
              'center'
            );
            return [
              WT.titleBlock('What happened?', null, { w, size: 22 }),
              WT.quickGrid(
                [
                  { icon: 'droplet', title: 'Leaking pipe', sub: 'Water loss' },
                  { icon: 'alert', title: 'No water', sub: 'Supply cut' },
                  { icon: 'water', title: 'Dirty water', sub: 'Colour or smell' },
                  { icon: 'station', title: 'Broken source', sub: 'Well or tap' },
                  { icon: 'water', title: 'Drainage', sub: 'Blocked canal' },
                  { icon: 'shield', title: 'Septic tank', sub: 'Overflow or smell' },
                ],
                w,
                3
              ),
              WT.sectionTitle('How urgent is it?', w),
              WT.segmented(['Low', 'Medium', 'High', 'Critical'], w, 1),
              WT.field('Where is it?', 'Purok 1 – Mabini · Near the purok hall', w, { icon: 'map' }),
              WT.field('Describe the problem', 'e.g. Water has been leaking since this morning', w, {
                area: true,
              }),
              WT.photoGrid(w, 2),
              contact,
              WT.checkRow('I confirm this report is accurate and may be shared with barangay staff.', true, w),
              WT.button('Submit report', { w }),
              WT.smsCard(w, 'No data? Text the barangay hotline with your purok and problem.'),
            ];
          },
        }),
    },
    {
      id: 'resident-reports',
      role: 'resident',
      title: 'My reports',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'My reports',
          active: 'report',
          initials: 'JD',
          back: true,
          body: (w) => [
            WT.tabs(
              [
                { label: 'All', count: 6 },
                { label: 'Open', count: 2 },
                { label: 'Resolved', count: 4 },
              ],
              w,
              0
            ),
            WT.search(w, 'Search ticket or keyword'),
            WT.chipRow(['All', 'Leak', 'No water', 'Drainage', 'Septic'], w, 0),
            WT.incidentCard(
              'Leaking pipe near purok hall',
              'Purok 1 · Reported 2h ago · High',
              'In progress',
              'info',
              w
            ),
            WT.incidentCard(
              'Cloudy water since yesterday',
              'Purok 1 · Reported yesterday · Medium',
              'Assigned',
              'info',
              w
            ),
            WT.incidentCard(
              'Blocked drainage on Mabini St.',
              'Purok 1 · Reported 3 days ago · Low',
              'Resolved',
              'safe',
              w
            ),
            WT.incidentCard('No water in Purok 1', 'Purok 1 · Reported 5 days ago · Critical', 'Closed', 'neutral', w),
            WT.notice('Tap a report to see its full timeline, photos and assigned BHW.', 'info', w),
          ],
        }),
    },
    {
      id: 'resident-report-detail',
      role: 'resident',
      title: 'Report detail / timeline',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Report details',
          active: 'report',
          initials: 'JD',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('Leaking pipe near purok hall', {
                    w: w - 100,
                    size: 17,
                    weight: 800,
                    color: C.ink,
                    lh: 21,
                  }),
                  WT.textBlock('WT-2026-000123 · Purok 1 – Mabini', {
                    w: w - 100,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                3
              ),
              WT.badge('In progress', 'info'),
              w
            );
            const info = WT.card({
              w,
              children: [
                WT.grid(
                  [
                    (cw) => WT.labelValue('Category', 'Leaking pipe', cw),
                    (cw) => WT.labelValue('Urgency', 'High', cw),
                    (cw) => WT.labelValue('Assigned to', 'Ana Reyes · BHW P1', cw),
                    (cw) => WT.labelValue('Reported', 'Today, 8:10 AM', cw),
                  ],
                  w - 28,
                  2,
                  8
                ),
                WT.divider(w - 28),
                WT.textBlock(
                  'Water has been leaking since this morning. The purok hall side is muddy and slippery.',
                  { w: w - 28, size: 8.5, color: C.muted, lh: 13 }
                ),
              ],
            });
            const timeline = WT.card({
              w,
              title: 'Timeline',
              children: [
                WT.timeline(
                  [
                    { title: 'Report submitted', meta: 'You · Today 8:10 AM', done: true },
                    { title: 'Verified by BHW', meta: 'Ana Reyes · Today 9:02 AM', done: true },
                    { title: 'Assigned to repair team', meta: 'Barangay admin · Today 9:20 AM', done: true },
                    {
                      title: 'Resolution photo uploaded',
                      meta: 'Repair team · Today 11:40 AM',
                      done: false,
                    },
                  ],
                  w - 28
                ),
              ],
            });
            return [
              head,
              WT.stepper(['Submitted', 'Verified', 'Assigned', 'Resolved'], w, 2),
              info,
              WT.photoGrid(w, 2),
              timeline,
              WT.button('Confirm resolved', { w }),
              WT.button('Still not fixed — reopen', { w, variant: 'secondary' }),
            ];
          },
        }),
    },
    {
      id: 'resident-sources',
      role: 'resident',
      title: 'Water sources',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Water sources',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => [
            WT.search(w, 'Search source or purok'),
            WT.chipRow(['All', 'Safe', 'Caution', 'Unsafe', 'Deep well', 'Spring'], w, 0),
            WT.sourceCard(
              'Mabini Deep Well',
              'Deep well · Purok 1 · 120 m away',
              'Safe',
              'Last test: 2 days ago · pH 7.2',
              'safe',
              w
            ),
            WT.sourceCard(
              'Purok 2 Spring',
              'Spring · Purok 2 · 480 m away',
              'Caution',
              'Turbidity 7 NTU · Tested yesterday',
              'caution',
              w
            ),
            WT.sourceCard(
              'Purok 3 Shallow Well',
              'Shallow well · Purok 3 · 1.1 km away',
              'Unsafe',
              'Bacteria positive · Tested 3 days ago',
              'danger',
              w
            ),
            WT.sourceCard(
              'Bonifacio Community Tap',
              'Piped supply · Purok 3 · 900 m away',
              'Safe',
              'Last test: 5 days ago · pH 7.4',
              'safe',
              w
            ),
            WT.notice(
              'Unsafe sources show the reason and the date of the last test. Report a problem if the water looks different.',
              'info',
              w
            ),
          ],
        }),
    },
    {
      id: 'resident-source-detail',
      role: 'resident',
      title: 'Source detail',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Source profile',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('Mabini Deep Well', {
                    w: w - 72,
                    size: 18,
                    weight: 800,
                    color: C.ink,
                    lh: 22,
                  }),
                  WT.textBlock('Deep well · Purok 1 – Mabini', {
                    w: w - 72,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                2
              ),
              WT.badge('Safe', 'safe'),
              w
            );
            const chart = WT.card({
              w,
              title: 'Test history',
              headerRight: WT.badge('12 tests', 'info'),
              children: [
                WT.chart(w - 28, 112, [6.8, 7.0, 7.2, 7.1, 7.2, 7.3, 7.2, 7.2], [
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  'safe',
                ]),
                WT.rowBetween(
                  WT.textBlock('Last 8 tests · 30 days', {
                    w: 160,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                  WT.textBlock('See all →', {
                    w: 60,
                    size: 8,
                    weight: 700,
                    color: C.waterDark,
                    lh: 11,
                  }),
                  w - 28
                ),
              ],
            });
            const note = WT.card({
              w,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'Latest BHW note',
              children: [
                WT.textBlock(
                  '“Clear, no smell. Chlorine residual is within range. Continue boiling before drinking.”',
                  { w: w - 28, size: 8.5, color: C.muted, lh: 13 }
                ),
                WT.textBlock('Ana Reyes · 2 days ago', { w: w - 28, size: 7.5, color: C.faint, lh: 10 }),
              ],
            });
            return [
              WT.map(w, 120, [{ x: 0.52, y: 0.48, tone: 'safe' }]),
              head,
              WT.statGrid(
                [
                  ['pH', '7.2', '6.5–8.5', 'safe'],
                  ['Turbidity', '1.2', 'NTU · limit 5', 'safe'],
                  ['Chlorine', '0.5', 'mg/L · 0.2–1.5', 'safe'],
                ],
                w,
                3,
                { valueSize: 18 }
              ),
              chart,
              note,
              WT.hstack(
                [
                  WT.button('Directions', { w: (w - 8) / 2, variant: 'secondary', icon: 'map' }),
                  WT.button('Report problem', { w: (w - 8) / 2, icon: 'plus' }),
                ],
                8
              ),
            ];
          },
        }),
    }
  );
})();


﻿/* ==========================================================================
   WaterTrack Figma design generator · resident screens B
   Stations, outages, sanitation, health, advisories, notifications, profile.
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'resident-stations',
      role: 'resident',
      title: 'Refilling stations',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Refilling stations',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => [
            WT.search(w, 'Search station or street'),
            WT.hstack(
              [WT.segmented(['List', 'Map'], 150, 0), WT.chip('Open now', true)],
              8,
              'center'
            ),
            WT.stationCard(
              'AquaRefill Purok 1',
              'Mabini St. · 300 m away · Open until 8 PM',
              'Compliant',
              'safe',
              '₱25 / 5 gal',
              'Purified · Delivery',
              w
            ),
            WT.stationCard(
              'San Isidro Water Station',
              'Rizal Ave. · 650 m away · Open until 7 PM',
              'For improvement',
              'caution',
              '₱20 / 5 gal',
              'Spring · Pick-up only',
              w
            ),
            WT.stationCard(
              'Purok 5 Refilling Hub',
              'Malinis St. · 1.2 km away · Closed today',
              'Closed',
              'neutral',
              '₱22 / 5 gal',
              'Purified · No delivery',
              w
            ),
            WT.notice(
              'Prices are set by the station and may change. Compliance is based on the latest barangay inspection.',
              'info',
              w
            ),
          ],
        }),
    },
    {
      id: 'resident-station-detail',
      role: 'resident',
      title: 'Station detail',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Station profile',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('AquaRefill Purok 1', {
                    w: w - 100,
                    size: 18,
                    weight: 800,
                    color: C.ink,
                    lh: 22,
                  }),
                  WT.textBlock('Mabini St. · Purok 1 · 300 m away', {
                    w: w - 100,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                2
              ),
              WT.badge('Compliant', 'safe'),
              w
            );
            const services = WT.card({
              w,
              title: 'Services',
              children: [
                WT.hstack(
                  [WT.chip('Purified water'), WT.chip('Container refill'), WT.chip('Delivery'), WT.chip('GCash')],
                  6
                ),
              ],
            });
            const inspection = WT.card({
              w,
              title: 'Latest inspection',
              children: [
                WT.checklist(
                  [
                    { label: 'Water treatment records', sub: 'Updated daily', status: 'pass' },
                    { label: 'Container sanitation', sub: 'Rinsed and covered', status: 'pass' },
                    { label: 'Staff hygiene', sub: 'Handwashing available', status: 'pass' },
                  ],
                  w - 28
                ),
              ],
            });
            return [
              head,
              WT.scoreCard(92, w, {
                title: 'Inspection score',
                subtitle: 'Last inspected 8 days ago',
                tone: 'safe',
                h: 100,
              }),
              WT.statGrid(
                [
                  ['Price', '₱25', 'per 5 gallons', ''],
                  ['Open', '8–8', 'Mon–Sat', ''],
                  ['Delivery', 'Yes', 'within Purok 1', ''],
                ],
                w,
                3,
                { valueSize: 16 }
              ),
              services,
              inspection,
              WT.hstack(
                [
                  WT.button('Call station', { w: (w - 8) / 2, variant: 'secondary', icon: 'phone' }),
                  WT.button('Report issue', { w: (w - 8) / 2, icon: 'plus' }),
                ],
                8
              ),
            ];
          },
        }),
    },
    {
      id: 'resident-outages',
      role: 'resident',
      title: 'Outage board',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Outage board',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const active = WT.card({
              w,
              fill: C.redSoft,
              stroke: '#F4B8B2',
              title: 'Main line break along National Road',
              subtitle: 'Purok 1, 2 and 3 · 86 households',
              headerRight: WT.badge('Active', 'danger'),
              children: [
                WT.rowBetween(
                  WT.textBlock('ETA · 4:00 PM today', {
                    w: 180,
                    size: 9,
                    weight: 700,
                    color: C.red,
                    lh: 12,
                  }),
                  WT.textBlock('See updates →', {
                    w: 74,
                    size: 8,
                    weight: 700,
                    color: C.red,
                    lh: 11,
                  }),
                  w - 28
                ),
                WT.progress(65, w - 28, 'danger'),
                WT.textBlock('Updated 18 minutes ago · 14 residents confirmed still out', {
                  w: w - 28,
                  size: 7.5,
                  color: C.red,
                  lh: 10,
                }),
              ],
            });
            const confirm = WT.card({
              w,
              title: 'Is your water still out?',
              subtitle: 'Your confirmation helps the barangay update the ETA.',
              children: [
                WT.hstack(
                  [
                    WT.button('Still no water', { w: (w - 28 - 8) / 2 }),
                    WT.button('Water is back', { w: (w - 28 - 8) / 2, variant: 'secondary' }),
                  ],
                  8
                ),
              ],
            });
            const timeline = WT.card({
              w,
              title: 'Outage timeline',
              children: [
                WT.timeline(
                  [
                    { title: 'Outage reported', meta: 'Purok 1 · 7:40 AM', done: true },
                    { title: 'Repair team dispatched', meta: 'Barangay admin · 8:05 AM', done: true },
                    { title: 'ETA updated to 4:00 PM', meta: 'Repair team · 11:20 AM', done: true },
                    { title: 'Water restored', meta: 'Pending confirmation', done: false },
                  ],
                  w - 28
                ),
              ],
            });
            const past = WT.listCard(
              [
                {
                  icon: 'cloud',
                  title: 'Purok 2 pump repair',
                  meta: 'Resolved yesterday · 5h',
                  right: 'Resolved',
                  tone: 'safe',
                },
                {
                  icon: 'cloud',
                  title: 'Purok 5 low pressure',
                  meta: 'Resolved 3 days ago · 2h',
                  right: 'Resolved',
                  tone: 'safe',
                },
              ],
              w
            );
            return [
              active,
              confirm,
              timeline,
              WT.sectionTitle('Past outages', w),
              past,
              WT.button('Report an outage', { w, variant: 'secondary', icon: 'plus' }),
            ];
          },
        }),
    },
    {
      id: 'resident-sanitation',
      role: 'resident',
      title: 'Sanitation scorecard',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Sanitation',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Your household', 'Purok 1 – Mabini · HH-P1-014', { w: w - 84, size: 20 }),
              WT.badge('Compliant', 'safe'),
              w
            );
            const score = WT.card({
              w,
              fill: C.greenSoft,
              stroke: '#B7DFB9',
              children: [
                WT.hstack(
                  [
                    WT.scoreRing(88, 58, 'safe'),
                    WT.vstack(
                      [
                        WT.textBlock('Sanitation score', {
                          w: w - 100,
                          size: 13,
                          weight: 800,
                          color: C.green,
                          lh: 17,
                        }),
                        WT.textBlock('Last survey: 12 Sep 2026', {
                          w: w - 100,
                          size: 8.5,
                          color: C.green,
                          lh: 12,
                        }),
                      ],
                      2
                    ),
                  ],
                  12,
                  'center'
                ),
                WT.progress(88, w - 28, 'safe'),
                WT.textBlock('Based on toilet, water, handwashing and waste handling.', {
                  w: w - 28,
                  size: 7.5,
                  color: C.green,
                  lh: 10,
                }),
              ],
            });
            const actions = WT.listCard(
              [
                {
                  icon: 'clock',
                  title: 'Desludging due',
                  meta: 'March 2027 · 5-year interval',
                  right: 'Upcoming',
                  tone: 'info',
                },
                {
                  icon: 'water',
                  title: 'Repair handwashing tap',
                  meta: 'Minor leak reported by BHW',
                  right: 'Due soon',
                  tone: 'caution',
                },
              ],
              w,
              { title: 'Next actions' }
            );
            const checklist = WT.card({
              w,
              title: 'Household checklist',
              children: [
                WT.checklist(
                  [
                    { label: 'Toilet with water seal', sub: 'Functional and clean', status: 'pass' },
                    { label: 'Handwashing station', sub: 'Soap and water available', status: 'pass' },
                    { label: 'Covered water storage', sub: 'No mosquitoes or dust', status: 'pass' },
                  ],
                  w - 28
                ),
              ],
            });
            return [
              head,
              score,
              actions,
              checklist,
              WT.button('Request an inspection', { w }),
              WT.notice('Staff notes and household contact details are never shown on this page.', 'info', w),
            ];
          },
        }),
    },
    {
      id: 'resident-health',
      role: 'resident',
      title: 'Health & water',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Health & water',
          active: 'home',
          initials: 'JD',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Purok 1 health watch', 'Updated this week · staff-only data anonymised', {
                w: w - 84,
                size: 20,
              }),
              WT.badge('Moderate', 'caution'),
              w
            );
            const risk = WT.card({
              w,
              fill: C.amberSoft,
              stroke: '#F2D29B',
              title: 'Water–health risk',
              subtitle: '4-week illness cases + water complaints + unsafe tests',
              headerRight: WT.textBlock('62', {
                w: 50,
                size: 26,
                weight: 800,
                color: C.amber,
                lh: 30,
              }),
              children: [
                WT.progress(62, w - 28, 'caution'),
                WT.textBlock('Slightly elevated. 3 households reported cloudy water this week.', {
                  w: w - 28,
                  size: 8,
                  color: C.amber,
                  lh: 11,
                }),
              ],
            });
            const watch = WT.card({
              w,
              title: 'What to watch for',
              subtitle: 'Seek care if anyone in the household has:',
              children: [
                WT.hstack(
                  [WT.chip('Diarrhoea'), WT.chip('Vomiting'), WT.chip('Fever'), WT.chip('Stomach pain')],
                  6
                ),
              ],
            });
            const prevention = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Boil drinking water',
                  meta: '1 minute rolling boil, or use purified water',
                },
                { icon: 'water', title: 'Clean storage containers', meta: 'Cover and rinse weekly' },
                { icon: 'shield', title: 'Wash hands with soap', meta: 'Before eating and after toilet' },
              ],
              w,
              { title: 'Prevention at home' }
            );
            return [
              head,
              risk,
              WT.statGrid(
                [
                  ['Safe sources', '3 of 4', 'in your purok', 'safe'],
                  ['Active advisories', '2', '1 emergency', 'caution'],
                ],
                w,
                2
              ),
              watch,
              prevention,
              WT.hstack(
                [
                  WT.button('Find health center', { w: (w - 8) / 2, icon: 'map' }),
                  WT.button('Read advisories', { w: (w - 8) / 2, variant: 'secondary', icon: 'bell' }),
                ],
                8
              ),
              WT.notice(
                'Individual illness records are never shown to residents. This page uses anonymised purok totals only.',
                'info',
                w
              ),
            ];
          },
        }),
    },
    {
      id: 'resident-advisories',
      role: 'resident',
      title: 'Advisories / emergency mode',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Advisories',
          active: 'alerts',
          initials: 'JD',
          body: (w) => [
            WT.heroCard({
              w,
              tone: 'danger',
              eyebrow: 'Emergency mode · 2h ago',
              title: 'Flood advisory: store safe water now',
              body: 'Heavy rain is expected tonight. Fill clean containers, move them above flood level, and avoid wading in flood water.',
              link: 'Read full advisory →',
              h: 112,
            }),
            WT.chipRow(['All', 'Emergency', 'Water', 'Health', 'Outage'], w, 0),
            WT.advisoryCard(
              'Boil water before drinking',
              'Purok 1 and 2 are under a precautionary boil-water notice until Friday.',
              'Today 6:00 AM · Admin',
              'danger',
              w
            ),
            WT.advisoryCard(
              'Purok 3 source cleared',
              'The shallow well passed retesting. It is safe again for household use.',
              'Yesterday 4:30 PM · BHW',
              'safe',
              w
            ),
            WT.advisoryCard(
              'Scheduled maintenance',
              'Purok 5 water supply will be interrupted from 1–3 PM on Saturday.',
              '2 days ago · Admin',
              'caution',
              w
            ),
            WT.smsCard(w, 'No data? Text the barangay hotline to request SMS advisories.'),
          ],
        }),
    },
    {
      id: 'resident-notifications',
      role: 'resident',
      title: 'Notification center',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Notifications',
          active: 'alerts',
          initials: 'JD',
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Notifications', 'Advisories, ticket updates and barangay alerts.', {
                w: w - 90,
                size: 20,
              }),
              WT.badge('3 unread', 'info'),
              w
            );
            const filters = WT.rowBetween(
              WT.hstack(
                [WT.chip('All', true), WT.chip('Unread'), WT.chip('Advisory'), WT.chip('Ticket')],
                6
              ),
              WT.textBlock('Mark all read', {
                w: 62,
                size: 8,
                weight: 700,
                color: C.waterDark,
                lh: 11,
              }),
              w
            );
            const today = WT.listCard(
              [
                {
                  icon: 'bell',
                  title: 'Flood advisory: store safe water now',
                  meta: 'Emergency · 2h ago',
                  right: 'New',
                  tone: 'danger',
                },
                {
                  icon: 'droplet',
                  title: 'Your report is now in progress',
                  meta: 'WT-2026-000123 · 3h ago',
                  right: 'New',
                  tone: 'info',
                },
                {
                  icon: 'cloud',
                  title: 'Outage ETA updated to 4:00 PM',
                  meta: 'Purok 1, 2, 3 · 5h ago',
                  right: 'New',
                  tone: 'info',
                },
              ],
              w
            );
            const earlier = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Mabini Deep Well passed retesting',
                  meta: 'Source update · Yesterday',
                  right: 'Read',
                  tone: 'neutral',
                },
                {
                  icon: 'health',
                  title: 'Health watch: moderate risk in Purok 1',
                  meta: 'Weekly update · 2 days ago',
                  right: 'Read',
                  tone: 'neutral',
                },
              ],
              w
            );
            return [
              head,
              filters,
              WT.sectionTitle('Today', w),
              today,
              WT.sectionTitle('Earlier', w),
              earlier,
              WT.smsCard(w, 'No data? Text the barangay hotline to ask for an SMS update.'),
            ];
          },
        }),
    },
    {
      id: 'resident-profile',
      role: 'resident',
      title: 'Profile & settings',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Profile',
          active: 'profile',
          initials: 'JD',
          body: (w) => {
            const header = WT.profileHeader(
              'JD',
              'Juan dela Cruz',
              'Resident · Purok 1 – Mabini · HH-P1-014',
              'Verified',
              w
            );
            const settings = WT.card({
              w,
              children: [
                WT.settingsRow('Language', 'English', w - 28),
                WT.settingsRow('Theme', 'Light', w - 28),
                WT.settingsRow('Notifications', 'On', w - 28),
                WT.settingsRow('Offline & sync', '2 pending →', w - 28, 'info'),
              ],
              padding: 14,
              gap: 0,
            });
            const privacy = WT.card({
              w,
              children: [
                WT.settingsRow('Privacy notice', 'View', w - 28, 'info'),
                WT.settingsRow('About WaterTrack', 'v0.2.0', w - 28),
                WT.settingsRow('Reset demo data', 'Restore seed', w - 28, 'danger'),
              ],
              padding: 14,
              gap: 0,
            });
            return [
              header,
              settings,
              privacy,
              WT.button('Log out', { w, variant: 'secondary', icon: 'logout' }),
              WT.notice(
                'Your data is stored on this device in demo mode. Reset demo data clears local rows and signs you out.',
                'info',
                w
              ),
            ];
          },
        }),
    }
  );
})();


/* ==========================================================================
   WaterTrack Figma design generator · BHW / inspector screens
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'bhw-dashboard',
      role: 'bhw',
      title: 'BHW dashboard',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'BHW dashboard',
          active: 'home',
          role: 'bhw',
          initials: 'AR',
          body: (w) => {
            const greeting = WT.rowBetween(
              WT.titleBlock('Good morning, Ana', 'Purok 1 – Mabini · Wednesday', {
                w: w - 58,
                size: 20,
              }),
              WT.badge('P1', 'info'),
              w
            );
            const offline = WT.rowBetween(
              WT.badge('Offline · 2 queued', 'caution'),
              WT.textBlock('Last sync 9:12 AM', {
                w: 100,
                size: 8,
                color: C.muted,
                lh: 11,
              }),
              w
            );
            const tasks = WT.listCard(
              [
                {
                  icon: 'droplet',
                  title: 'Test Mabini Deep Well',
                  meta: 'Source test · due today',
                  right: 'Due',
                  tone: 'caution',
                },
                {
                  icon: 'alert',
                  title: 'Verify leaking pipe report',
                  meta: 'WT-2026-000123 · high',
                  right: 'Assigned',
                  tone: 'info',
                },
                {
                  icon: 'station',
                  title: 'Inspect AquaRefill Purok 1',
                  meta: 'Station inspection · due in 2 days',
                  right: 'Soon',
                  tone: 'neutral',
                },
              ],
              w,
              { title: 'Today’s field tasks', headerRight: WT.badge('3 due', 'caution') }
            );
            return [
              greeting,
              offline,
              tasks,
              WT.statGrid(
                [
                  ['Open tickets', '4', '2 high priority', 'info'],
                  ['Sources to test', '2', 'Purok 1 and 3', 'caution'],
                  ['Surveys due', '5', 'this week', ''],
                  ['Unsafe sources', '1', 'Purok 3 well', 'danger'],
                ],
                w,
                2
              ),
              WT.sectionTitle('Quick actions', w),
              WT.quickGrid(
                [
                  { icon: 'qr', title: 'Scan source QR', sub: 'Open a profile fast' },
                  { icon: 'droplet', title: 'Log a test', sub: 'pH, turbidity, chlorine' },
                  { icon: 'station', title: 'Inspect station', sub: 'Compliance checklist' },
                  { icon: 'water', title: 'Sanitation survey', sub: 'Household visit' },
                ],
                w,
                2
              ),
            ];
          },
        }),
    },
    {
      id: 'bhw-tasks',
      role: 'bhw',
      title: 'Tasks & incidents',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Tasks',
          active: 'tasks',
          role: 'bhw',
          initials: 'AR',
          body: (w) => [
            WT.tabs(
              [
                { label: 'Assigned', count: 4 },
                { label: 'Unassigned', count: 2 },
                { label: 'All', count: 12 },
              ],
              w,
              0
            ),
            WT.search(w, 'Search ticket or purok'),
            WT.chipRow(['All', 'High', 'Overdue', 'Purok 1'], w, 0),
            WT.incidentCard(
              'Leaking pipe near purok hall',
              'Purok 1 · High · Due in 2h',
              'In progress',
              'info',
              w
            ),
            WT.incidentCard(
              'Cloudy water since yesterday',
              'Purok 1 · Medium · Due today',
              'Assigned',
              'info',
              w
            ),
            WT.incidentCard(
              'Overflowing septic tank',
              'Purok 2 · Critical · Overdue 4h',
              'Overdue',
              'danger',
              w
            ),
            WT.incidentCard(
              'Blocked drainage on Mabini St.',
              'Purok 1 · Low · Due tomorrow',
              'Assigned',
              'neutral',
              w
            ),
            WT.button('Claim an unassigned ticket', { w, variant: 'secondary', icon: 'plus' }),
            WT.notice('2 tasks are overdue. Open the ticket and add a remark if you cannot finish today.', 'caution', w),
          ],
        }),
    },
    {
      id: 'bhw-scan',
      role: 'bhw',
      title: 'Scan source QR',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Scan source QR',
          active: 'scan',
          role: 'bhw',
          initials: 'AR',
          back: true,
          body: (w) => [
            WT.camera(w, 220),
            WT.titleBlock('Scan the QR sticker', 'The sticker is usually on the well cover, tap stand or station counter.', {
              w,
              size: 20,
            }),
            WT.hstack(
              [
                WT.button('Turn on torch', { w: (w - 8) / 2, variant: 'secondary', icon: 'star' }),
                WT.button('Enter code', { w: (w - 8) / 2, variant: 'secondary', icon: 'edit' }),
              ],
              8
            ),
            WT.listCard(
              [
                {
                  icon: 'droplet',
                  title: 'Mabini Deep Well',
                  meta: 'Purok 1 · 2h ago',
                  right: 'Open',
                  tone: 'info',
                },
                {
                  icon: 'droplet',
                  title: 'Purok 3 Shallow Well',
                  meta: 'Purok 3 · Yesterday',
                  right: 'Unsafe',
                  tone: 'danger',
                },
              ],
              w,
              { title: 'Recent scans' }
            ),
            WT.notice('If the QR is damaged, enter the short code printed under it (e.g. WT-P1-004).', 'info', w),
          ],
        }),
    },
    {
      id: 'bhw-source-test',
      role: 'bhw',
      title: 'Log a source test',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Log source test',
          active: 'scan',
          role: 'bhw',
          initials: 'AR',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('Mabini Deep Well', {
                    w: w - 74,
                    size: 18,
                    weight: 800,
                    color: C.ink,
                    lh: 22,
                  }),
                  WT.textBlock('Purok 1 · Last test 2 days ago', {
                    w: w - 74,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                2
              ),
              WT.badge('Safe', 'safe'),
              w
            );
            const status = WT.card({
              w,
              fill: C.greenSoft,
              stroke: '#B7DFB9',
              title: 'Computed status',
              subtitle: 'pH 7.2 · turbidity 1.2 · chlorine 0.5',
              headerRight: WT.badge('Safe', 'safe'),
              children: [
                WT.textBlock('All parameters are inside the barangay thresholds.', {
                  w: w - 28,
                  size: 8,
                  color: C.green,
                  lh: 11,
                }),
              ],
            });
            return [
              head,
              WT.formGrid(
                [
                  (cw) => WT.field('pH', '7.2', cw),
                  (cw) => WT.field('Turbidity (NTU)', '1.2', cw),
                  (cw) => WT.field('Chlorine (mg/L)', '0.5', cw),
                  (cw) => WT.field('H₂S test', 'Pass', cw, { select: true }),
                  (cw) => WT.field('Bacteria', 'Negative', cw, { select: true }),
                  (cw) => WT.field('Test date', 'Today, 9:40 AM', cw, { select: true }),
                ],
                w,
                2
              ),
              status,
              WT.field('Field note', 'e.g. Clear, no smell. Tap stand clean.', w, { area: true }),
              WT.photoGrid(w, 1),
              WT.button('Save test', { w }),
              WT.notice(
                'Offline? The test is saved locally and queued. The source status updates on this phone immediately.',
                'info',
                w
              ),
            ];
          },
        }),
    },
    {
      id: 'bhw-station-inspect',
      role: 'bhw',
      title: 'Inspect a refilling station',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Station inspection',
          active: 'scan',
          role: 'bhw',
          initials: 'AR',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('AquaRefill Purok 1', {
                    w: w - 100,
                    size: 18,
                    weight: 800,
                    color: C.ink,
                    lh: 22,
                  }),
                  WT.textBlock('Mabini St. · Last inspected 8 days ago', {
                    w: w - 100,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                2
              ),
              WT.badge('Compliant', 'safe'),
              w
            );
            const checklist = WT.card({
              w,
              title: 'Checklist',
              children: [
                WT.checklist(
                  [
                    { label: 'Water treatment records', sub: 'Updated daily', status: 'pass' },
                    { label: 'Container sanitation', sub: 'Rinsed and covered', status: 'pass' },
                    { label: 'Staff hygiene', sub: 'Handwashing available', status: 'pass' },
                    { label: 'Source and storage', sub: 'Covered, no leaks', status: 'pass' },
                    { label: 'Signage and price list', sub: 'Posted and readable', status: 'fail' },
                  ],
                  w - 28
                ),
              ],
            });
            const score = WT.card({
              w,
              fill: C.greenSoft,
              stroke: '#B7DFB9',
              title: 'Score preview',
              subtitle: '4 of 5 passed',
              headerRight: WT.textBlock('80', {
                w: 50,
                size: 26,
                weight: 800,
                color: C.green,
                lh: 30,
              }),
              children: [
                WT.progress(80, w - 28, 'safe'),
                WT.textBlock('80 = Compliant. Add a note for the failed signage item.', {
                  w: w - 28,
                  size: 8,
                  color: C.green,
                  lh: 11,
                }),
              ],
            });
            return [
              head,
              checklist,
              score,
              WT.field('Inspector note', 'e.g. Price list is faded; ask owner to reprint.', w, { area: true }),
              WT.photoGrid(w, 1),
              WT.button('Submit inspection', { w }),
            ];
          },
        }),
    },
    {
      id: 'bhw-survey',
      role: 'bhw',
      title: 'Sanitation survey',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Sanitation survey',
          active: 'tasks',
          role: 'bhw',
          initials: 'AR',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.vstack(
                [
                  WT.textBlock('HH-P1-014 · Dela Cruz', {
                    w: w - 74,
                    size: 17,
                    weight: 800,
                    color: C.ink,
                    lh: 21,
                  }),
                  WT.textBlock('Purok 1 – Mabini · 4 members', {
                    w: w - 74,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                ],
                2
              ),
              WT.badge('Due', 'caution'),
              w
            );
            const checklist = WT.card({
              w,
              title: 'Household checklist',
              children: [
                WT.checklist(
                  [
                    { label: 'Toilet with water seal', sub: 'Functional and clean', status: 'pass' },
                    { label: 'Handwashing station', sub: 'Soap and water available', status: 'pass' },
                    { label: 'Covered water storage', sub: 'No mosquitoes or dust', status: 'pass' },
                    { label: 'Proper waste segregation', sub: 'Segregated bins', status: 'fail' },
                  ],
                  w - 28
                ),
              ],
            });
            const score = WT.card({
              w,
              fill: C.greenSoft,
              stroke: '#B7DFB9',
              title: 'Score preview',
              subtitle: '3 of 4 passed',
              headerRight: WT.textBlock('75', {
                w: 50,
                size: 26,
                weight: 800,
                color: C.green,
                lh: 30,
              }),
              children: [
                WT.progress(75, w - 28, 'safe'),
                WT.textBlock('Follow-up: waste segregation. Desludging due March 2027.', {
                  w: w - 28,
                  size: 8,
                  color: C.green,
                  lh: 11,
                }),
              ],
            });
            return [
              head,
              WT.formGrid(
                [
                  (cw) => WT.field('Toilet type', 'Water-sealed', cw, { select: true }),
                  (cw) => WT.field('Water source', 'Mabini Deep Well', cw, { select: true }),
                  (cw) => WT.field('Handwashing', 'Soap + water', cw, { select: true }),
                  (cw) => WT.field('Waste disposal', 'Segregated', cw, { select: true }),
                ],
                w,
                2
              ),
              checklist,
              score,
              WT.field('Survey note', 'e.g. Advise covered bin and weekly collection.', w, { area: true }),
              WT.button('Save survey', { w }),
            ];
          },
        }),
    },
    {
      id: 'bhw-health',
      role: 'bhw',
      title: 'Health watch',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Health watch',
          active: 'home',
          role: 'bhw',
          initials: 'AR',
          back: true,
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Purok 1 health watch', 'Anonymised weekly counts · no names', {
                w: w - 84,
                size: 20,
              }),
              WT.badge('Moderate', 'caution'),
              w
            );
            const risk = WT.card({
              w,
              fill: C.amberSoft,
              stroke: '#F2D29B',
              title: 'Risk score',
              subtitle: '4-week cases + complaints + unsafe tests',
              headerRight: WT.textBlock('62', {
                w: 50,
                size: 26,
                weight: 800,
                color: C.amber,
                lh: 30,
              }),
              children: [
                WT.progress(62, w - 28, 'caution'),
                WT.textBlock('3 households reported cloudy water · 1 unsafe source test.', {
                  w: w - 28,
                  size: 8,
                  color: C.amber,
                  lh: 11,
                }),
              ],
            });
            const chart = WT.card({
              w,
              title: 'Illness cases · 4 weeks',
              headerRight: WT.badge('12 cases', 'info'),
              children: [
                WT.chart(w - 28, 112, [2, 4, 3, 6, 4, 7, 5, 6], [
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  'caution',
                ]),
                WT.rowBetween(
                  WT.textBlock('Diarrhoea · vomiting · fever', {
                    w: 220,
                    size: 8,
                    color: C.muted,
                    lh: 11,
                  }),
                  WT.textBlock('Details →', {
                    w: 50,
                    size: 8,
                    weight: 700,
                    color: C.waterDark,
                    lh: 11,
                  }),
                  w - 28
                ),
              ],
            });
            const table = WT.table(
              w,
              ['Age band', 'Cases', 'Trend'],
              [
                ['0–4', '3', { badge: 'Up', tone: 'caution' }],
                ['5–17', '4', { badge: 'Flat', tone: 'neutral' }],
                ['18+', '5', { badge: 'Down', tone: 'safe' }],
              ],
              { rowH: 36, widths: [1.4, 1, 1] }
            );
            return [
              head,
              WT.chipRow(['Purok 1', 'Purok 2', 'Purok 3'], w, 0),
              risk,
              chart,
              table,
              WT.button('Log weekly cases', { w, icon: 'plus' }),
              WT.notice(
                'Record counts only. Never enter a name, address or household code on this form.',
                'info',
                w
              ),
            ];
          },
        }),
    }
  );
})();


/* ==========================================================================
   WaterTrack Figma design generator · shared system screens
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'shared-sync',
      role: 'shared',
      title: 'Offline & sync',
      device: 'mobile',
      render: () =>
        WT.mobileShell({
          title: 'Offline & sync',
          active: 'profile',
          initials: 'JD',
          back: true,
          body: (w) => {
            const status = WT.card({
              w,
              fill: C.greenSoft,
              stroke: '#B7DFB9',
              title: 'You are online',
              subtitle: 'Changes sync automatically when connected.',
              headerRight: WT.badge('Online', 'safe'),
              children: [
                WT.rowBetween(
                  WT.textBlock('2 items waiting', {
                    w: 180,
                    size: 9,
                    weight: 700,
                    color: C.green,
                    lh: 12,
                  }),
                  WT.textBlock('Sync now →', {
                    w: 64,
                    size: 8,
                    weight: 700,
                    color: C.green,
                    lh: 11,
                  }),
                  w - 28
                ),
                WT.progress(35, w - 28, 'caution'),
                WT.textBlock('Last sync: today, 9:12 AM', {
                  w: w - 28,
                  size: 7.5,
                  color: C.green,
                  lh: 10,
                }),
              ],
            });
            return [
              status,
              WT.statGrid(
                [
                  ['Pending', '2', '1 report + 1 update', 'caution'],
                  ['Last sync', '9:12', '3 minutes ago', 'safe'],
                ],
                w,
                2,
                { valueSize: 22 }
              ),
              WT.sectionTitle('Queue', w),
              WT.listCard(
                [
                  {
                    icon: 'plus',
                    title: 'Incident report',
                    meta: 'Leaking pipe · saved 9:04 AM',
                    right: 'Pending',
                    tone: 'caution',
                  },
                  {
                    icon: 'edit',
                    title: 'Incident update',
                    meta: 'Added a photo · saved 9:08 AM',
                    right: 'Pending',
                    tone: 'caution',
                  },
                ],
                w
              ),
              WT.sectionTitle('Recent activity', w),
              WT.listCard(
                [
                  {
                    icon: 'check',
                    title: 'Water pulse synced',
                    meta: 'Today, 8:10 AM',
                    right: 'Done',
                    tone: 'safe',
                  },
                  {
                    icon: 'check',
                    title: 'Sanitation survey synced',
                    meta: 'Yesterday, 4:22 PM',
                    right: 'Done',
                    tone: 'safe',
                  },
                ],
                w
              ),
              WT.button('Sync now', { w, icon: 'sync' }),
              WT.smsCard(w, 'No connection at all? Text the barangay hotline instead.'),
            ];
          },
        }),
    },
    {
      id: 'admin-notifications',
      role: 'shared',
      title: 'Notification center · admin',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Notifications',
          title: 'Notifications',
          subtitle: 'Advisories, ticket updates, outage alerts and system notices.',
          actions: [WT.button('Mark all read', { w: 128, h: 36, size: 9.5, variant: 'secondary', icon: 'check' })],
          body: (w) => {
            const leftW = 752;
            const rightW = w - leftW - 16;
            const left = WT.card({
              w: leftW,
              padding: 14,
              gap: 10,
              children: [
                WT.sectionTitle('Today', leftW - 28),
                WT.listCard(
                  [
                    {
                      icon: 'alert',
                      title: 'New critical report: overflowing septic tank',
                      meta: 'Purok 2 · 12 min ago',
                      right: 'New',
                      tone: 'danger',
                    },
                    {
                      icon: 'droplet',
                      title: 'Auto-detected pulse alert in Purok 2',
                      meta: '3 households reported cloudy water · 1h ago',
                      right: 'New',
                      tone: 'info',
                    },
                    {
                      icon: 'cloud',
                      title: 'Outage ETA updated to 4:00 PM',
                      meta: 'Purok 1, 2, 3 · 2h ago',
                      right: 'New',
                      tone: 'info',
                    },
                    {
                      icon: 'bell',
                      title: 'Advisory published: boil water',
                      meta: 'Purok 1 and 2 · 3h ago',
                      right: 'New',
                      tone: 'info',
                    },
                  ],
                  leftW - 28,
                  { plain: true }
                ),
                WT.sectionTitle('Earlier', leftW - 28),
                WT.listCard(
                  [
                    {
                      icon: 'check',
                      title: 'Mabini Deep Well passed retesting',
                      meta: 'Source update · Yesterday',
                      right: 'Read',
                      tone: 'neutral',
                    },
                    {
                      icon: 'user',
                      title: 'Liza Mercado requested BHW access',
                      meta: 'Purok 2 · 2 days ago',
                      right: 'Read',
                      tone: 'neutral',
                    },
                  ],
                  leftW - 28,
                  { plain: true }
                ),
              ],
            });
            const right = WT.vstack(
              [
                WT.listCard(
                  [
                    {
                      icon: 'alert',
                      title: 'Incident updates',
                      meta: '2 unread',
                      right: '2',
                      tone: 'info',
                    },
                    {
                      icon: 'bell',
                      title: 'Advisories',
                      meta: '1 unread',
                      right: '1',
                      tone: 'info',
                    },
                    {
                      icon: 'cloud',
                      title: 'Outages',
                      meta: '1 unread',
                      right: '1',
                      tone: 'info',
                    },
                  ],
                  rightW,
                  { title: 'Unread by type' }
                ),
                WT.card({
                  w: rightW,
                  fill: C.lineSoft,
                  stroke: C.line,
                  title: 'Notification rules',
                  children: [
                    WT.textBlock(
                      'Admins receive critical incidents, auto-detected pulse alerts, new staff requests and system notices. Residents receive only public advisories and their own ticket updates.',
                      { w: rightW - 28, size: 8.5, color: C.muted, lh: 13 }
                    ),
                  ],
                }),
                WT.card({
                  w: rightW,
                  title: 'Delivery status',
                  children: [
                    WT.settingsRow('In-app', 'On', rightW - 28, 'info'),
                    WT.settingsRow('Web push', 'Not configured', rightW - 28),
                    WT.settingsRow('SMS fallback', 'On', rightW - 28, 'info'),
                  ],
                  padding: 14,
                  gap: 0,
                }),
              ],
              16
            );
            return WT.hstack([left, right], 16);
          },
        }),
    }
  );
})();


/* ==========================================================================
   WaterTrack Figma design generator · Barangay Admin desktop screens
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  const small = (label, opts = {}) =>
    WT.button(label, { h: 36, size: 9.5, variant: 'secondary', ...opts });
  const primary = (label, opts = {}) =>
    WT.button(label, { h: 36, size: 9.5, variant: 'primary', ...opts });
  const link = (label, w = 84) =>
    WT.textBlock(label, { w, size: 8, weight: 700, color: C.waterDark, lh: 11 });
  const caption = (label, w = 200) =>
    WT.textBlock(label, { w, size: 8, weight: 400, color: C.muted, lh: 11 });

  WT.screens.push(
    {
      id: 'admin-dashboard',
      role: 'admin',
      title: 'Barangay overview',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Overview',
          title: 'Barangay overview',
          subtitle: 'Barangay San Isidro · Monday, 26 October 2026',
          actions: [
            small('Last 30 days', { w: 120, icon: 'calendar' }),
            small('Export', { w: 96, icon: 'download' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search ticket, source or purok',
              [WT.chip('All puroks', true), WT.chip('Purok 1'), WT.chip('Purok 2')],
              [small('Refresh', { w: 98, icon: 'sync' })],
              w
            );
            const stats = WT.statGrid(
              [
                ['Open incidents', '12', '3 critical · 4 overdue', 'danger'],
                ['Unsafe sources', '2', '1 new this week', 'caution'],
                ['Active outages', '1', 'Purok 1, 2, 3', 'info'],
                ['Sanitation compliance', '84%', '21 of 25 households', 'safe'],
              ],
              w,
              4
            );
            const chartCard = WT.card({
              w: 750,
              title: 'Water pulse · last 14 days',
              subtitle: 'Clear vs. problem reports',
              headerRight: WT.badge('+8% clear', 'safe'),
              children: [
                WT.chart(722, 156, [8, 10, 9, 12, 11, 14, 13, 16, 15, 17, 16, 19, 18, 20], [
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  'safe',
                ]),
                WT.legend(
                  [
                    { label: 'Clear', color: C.green },
                    { label: 'Caution', color: '#D99A1C' },
                    { label: 'Unsafe', color: C.red },
                  ],
                  722
                ),
              ],
            });
            const mapCard = WT.card({
              w: 386,
              title: 'Purok risk map',
              subtitle: 'Unsafe sources and open tickets',
              headerRight: link('Open map →', 62),
              children: [
                WT.map(358, 170, [
                  { x: 0.3, y: 0.36, tone: 'safe' },
                  { x: 0.55, y: 0.26, tone: 'caution' },
                  { x: 0.67, y: 0.58, tone: 'info' },
                  { x: 0.42, y: 0.68, tone: 'danger' },
                  { x: 0.2, y: 0.62, tone: 'caution' },
                ]),
                WT.legend(
                  [
                    { label: 'Safe', color: C.green },
                    { label: 'Caution', color: '#D99A1C' },
                    { label: 'Unsafe', color: C.red },
                    { label: 'Station', color: C.water },
                  ],
                  358
                ),
              ],
            });
            const tableCard = WT.tableCard({
              w: 750,
              title: 'Priority incidents',
              headerRight: link('View all →', 62),
              headers: ['Ticket', 'Category', 'Purok', 'Urgency', 'Status', 'Age'],
              rows: [
                [
                  { title: 'WT-2026-000123', sub: 'Leaking pipe' },
                  'Leak',
                  'P1',
                  { badge: 'High', tone: 'caution' },
                  { badge: 'In progress', tone: 'info' },
                  '2h',
                ],
                [
                  { title: 'WT-2026-000121', sub: 'Overflowing septic' },
                  'Septic',
                  'P2',
                  { badge: 'Critical', tone: 'danger' },
                  { badge: 'Assigned', tone: 'info' },
                  '4h',
                ],
                [
                  { title: 'WT-2026-000118', sub: 'Cloudy water' },
                  'Water quality',
                  'P1',
                  { badge: 'Medium', tone: 'neutral' },
                  { badge: 'Resolved', tone: 'safe' },
                  '1d',
                ],
                [
                  { title: 'WT-2026-000116', sub: 'Blocked drainage' },
                  'Drainage',
                  'P4',
                  { badge: 'Low', tone: 'neutral' },
                  { badge: 'Submitted', tone: 'neutral' },
                  '2d',
                ],
              ],
              tableOpts: { rowH: 40, widths: [1.6, 1, 0.7, 1, 1.2, 0.7] },
            });
            const health = WT.listCard(
              [
                {
                  icon: 'health',
                  title: 'Purok 1',
                  meta: 'Risk 62 · moderate',
                  right: 'Watch',
                  tone: 'caution',
                },
                {
                  icon: 'health',
                  title: 'Purok 3',
                  meta: 'Risk 78 · high',
                  right: 'High',
                  tone: 'danger',
                },
                {
                  icon: 'health',
                  title: 'Purok 5',
                  meta: 'Risk 34 · low',
                  right: 'Low',
                  tone: 'safe',
                },
              ],
              386,
              { title: 'Health risk by purok', headerRight: WT.badge('This week', 'info') }
            );
            const quick = WT.card({
              w: 386,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'Quick actions',
              children: [
                WT.grid(
                  [
                    (cw) => small('Post advisory', { w: cw, icon: 'bell' }),
                    (cw) => small('Post outage', { w: cw, icon: 'cloud' }),
                    (cw) => small('Add source', { w: cw, icon: 'plus' }),
                    (cw) => small('Approve staff', { w: cw, icon: 'user' }),
                  ],
                  358,
                  2,
                  8
                ),
              ],
            });
            return WT.vstack(
              [
                toolbar,
                stats,
                WT.hstack([chartCard, mapCard], 16),
                WT.hstack([tableCard, WT.vstack([health, quick], 16)], 16),
              ],
              10
            );
          },
        }),
    },
    {
      id: 'admin-reports',
      role: 'admin',
      title: 'Analytics & reports',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Reports',
          title: 'Analytics & reports',
          subtitle: 'Filtered KPIs, trends and barangay reporting exports.',
          actions: [
            small('CSV', { w: 80, icon: 'download' }),
            primary('PDF', { w: 84, icon: 'download' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search purok or category',
              [WT.chip('Last 30 days', true), WT.chip('Purok 1'), WT.chip('Purok 2'), WT.chip('Purok 3')],
              [small('Apply filters', { w: 112, icon: 'filter' })],
              w
            );
            const stats = WT.statGrid(
              [
                ['Reports submitted', '128', '↑ 12% vs previous', 'info'],
                ['Resolved', '104', '81% resolution rate', 'safe'],
                ['Median resolution', '18h', 'target 24h', 'safe'],
                ['Unsafe sources', '2', 'of 10 sources', 'danger'],
              ],
              w,
              4
            );
            const trend = WT.card({
              w: 568,
              title: 'Rating trend',
              subtitle: 'Clear vs. problem reports',
              headerRight: WT.badge('14 days', 'info'),
              children: [
                WT.chart(540, 156, [8, 10, 9, 12, 11, 14, 13, 16, 15, 17, 16, 19, 18, 20], [
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  '',
                  'safe',
                ]),
              ],
            });
            const categories = WT.card({
              w: 568,
              title: 'Incidents by category',
              subtitle: 'Filtered period',
              headerRight: WT.badge('128 total', 'info'),
              children: [
                WT.chart(540, 156, [42, 26, 18, 14, 12, 10, 6], [
                  'danger',
                  'caution',
                  '',
                  '',
                  '',
                  '',
                  '',
                ]),
                WT.legend(
                  [
                    { label: 'Leak', color: C.red },
                    { label: 'No water', color: '#D99A1C' },
                    { label: 'Water quality', color: C.water },
                    { label: 'Drainage', color: C.muted },
                    { label: 'Septic', color: C.faint },
                  ],
                  540
                ),
              ],
            });
            const scorecard = WT.tableCard({
              w: 750,
              title: 'Purok scorecard',
              headerRight: link('Open sanitation →', 96),
              headers: ['Purok', 'Reports', 'Resolved', 'Median time', 'Compliance'],
              rows: [
                ['Purok 1 – Mabini', '38', '32', '14h', { badge: '92%', tone: 'safe' }],
                ['Purok 2 – Rizal', '27', '22', '21h', { badge: '84%', tone: 'caution' }],
                ['Purok 3 – Bonifacio', '31', '24', '19h', { badge: '78%', tone: 'caution' }],
                ['Purok 4 – Del Pilar', '18', '16', '12h', { badge: '96%', tone: 'safe' }],
                ['Purok 5 – Malinis', '14', '10', '28h', { badge: '68%', tone: 'danger' }],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 0.8, 0.9, 1, 1] },
            });
            const resolution = WT.card({
              w: 386,
              title: 'Resolution time',
              subtitle: 'Target 24h · median 18h',
              children: [WT.chart(358, 120, [28, 24, 22, 20, 19, 18], ['', '', '', '', '', 'safe'])],
            });
            const exportCard = WT.card({
              w: 386,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'Export contents',
              children: [
                WT.textBlock(
                  'Summary KPIs, category table, purok scorecard and all filtered incidents. No resident names.',
                  { w: 358, size: 8.5, color: C.muted, lh: 13 }
                ),
                WT.button('Download PDF report', { w: 358, h: 36, size: 9.5, icon: 'download' }),
              ],
            });
            return WT.vstack(
              [
                toolbar,
                stats,
                WT.hstack([trend, categories], 16),
                WT.hstack([scorecard, WT.vstack([resolution, exportCard], 16)], 16),
              ],
              16
            );
          },
        }),
    },
    {
      id: 'admin-incidents',
      role: 'admin',
      title: 'Incident queue',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Incidents',
          title: 'Incidents',
          subtitle: 'Triage, assign and resolve every resident report.',
          actions: [
            small('Export', { w: 96, icon: 'download' }),
            primary('New incident', { w: 128, icon: 'plus' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search ticket, keyword or reporter',
              [WT.chip('All', true), WT.chip('Open', true), WT.chip('Overdue'), WT.chip('Critical')],
              [small('Filters', { w: 96, icon: 'filter' })],
              w
            );
            const stats = WT.statGrid(
              [
                ['Open', '12', '3 critical', 'danger'],
                ['Overdue', '4', 'SLA breached', 'caution'],
                ['Assigned', '7', 'across 5 BHWs', 'info'],
                ['Resolved today', '9', 'median 18h', 'safe'],
              ],
              w,
              4
            );
            const table = WT.tableCard({
              w,
              title: 'Incident queue',
              headerRight: WT.badge('128 total', 'info'),
              headers: ['Ticket', 'Category', 'Purok', 'Urgency', 'Status', 'Assignee', 'Age', 'Action'],
              rows: [
                [
                  { title: 'WT-2026-000123', sub: 'Leaking pipe' },
                  'Leak',
                  'P1',
                  { badge: 'High', tone: 'caution' },
                  { badge: 'In progress', tone: 'info' },
                  'Ana Reyes',
                  '2h',
                  'Open',
                ],
                [
                  { title: 'WT-2026-000121', sub: 'Overflowing septic' },
                  'Septic',
                  'P2',
                  { badge: 'Critical', tone: 'danger' },
                  { badge: 'Assigned', tone: 'info' },
                  'Ben Cruz',
                  '4h',
                  'Open',
                ],
                [
                  { title: 'WT-2026-000118', sub: 'Cloudy water' },
                  'Water quality',
                  'P1',
                  { badge: 'Medium', tone: 'neutral' },
                  { badge: 'Resolved', tone: 'safe' },
                  'Ana Reyes',
                  '1d',
                  'Open',
                ],
                [
                  { title: 'WT-2026-000116', sub: 'Blocked drainage' },
                  'Drainage',
                  'P4',
                  { badge: 'Low', tone: 'neutral' },
                  { badge: 'Submitted', tone: 'neutral' },
                  'Unassigned',
                  '2d',
                  'Assign',
                ],
                [
                  { title: 'WT-2026-000112', sub: 'No water supply' },
                  'No water',
                  'P5',
                  { badge: 'High', tone: 'caution' },
                  { badge: 'Verified', tone: 'info' },
                  'Cita Lim',
                  '3d',
                  'Open',
                ],
                [
                  { title: 'WT-2026-000108', sub: 'Dirty water' },
                  'Water quality',
                  'P3',
                  { badge: 'Medium', tone: 'neutral' },
                  { badge: 'Closed', tone: 'neutral' },
                  'Dario Gomez',
                  '5d',
                  'Open',
                ],
              ],
              tableOpts: { rowH: 40, widths: [1.6, 1, 0.6, 0.9, 1.1, 1, 0.6, 0.7] },
            });
            const pagination = WT.pagination('Showing 1–6 of 128', ['1', '2', '3', '…', '22'], w);
            const sla = WT.listCard(
              [
                {
                  icon: 'clock',
                  title: 'WT-2026-000121 · septic overflow',
                  meta: 'Purok 2 · due in 2h',
                  right: 'At risk',
                  tone: 'danger',
                },
                {
                  icon: 'clock',
                  title: 'WT-2026-000112 · no water',
                  meta: 'Purok 5 · due today',
                  right: 'Watch',
                  tone: 'caution',
                },
              ],
              568,
              { title: 'SLA at risk', headerRight: WT.badge('2 tickets', 'danger') }
            );
            const resolved = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'WT-2026-000118 · cloudy water',
                  meta: 'Resolved by Ana Reyes · 1h ago',
                  right: 'Closed',
                  tone: 'safe',
                },
                {
                  icon: 'check',
                  title: 'WT-2026-000109 · leak',
                  meta: 'Resolved by Ben Cruz · 3h ago',
                  right: 'Closed',
                  tone: 'safe',
                },
              ],
              568,
              { title: 'Recently resolved' }
            );
            return WT.vstack(
              [
                toolbar,
                stats,
                table,
                pagination,
                WT.hstack([sla, resolved], 16),
              ],
              16
            );
          },
        }),
    },
    {
      id: 'admin-incident-detail',
      role: 'admin',
      title: 'Incident detail / triage',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Incidents',
          title: 'Incident WT-2026-000123',
          subtitle: 'Purok 1 – Mabini · submitted today at 8:10 AM',
          actions: [
            small('Back to queue', { w: 130, icon: 'arrowLeft' }),
            primary('Resolve', { w: 96, icon: 'check' }),
          ],
          body: (w) => {
            const leftW = 752;
            const rightW = w - leftW - 16;
            const incident = WT.card({
              w: leftW,
              children: [
                WT.rowBetween(
                  WT.vstack(
                    [
                      WT.textBlock('Leaking pipe near purok hall', {
                        w: leftW - 180,
                        size: 20,
                        weight: 800,
                        color: C.ink,
                        lh: 24,
                      }),
                      WT.textBlock('Leak · High urgency · Reported by Juan dela Cruz', {
                        w: leftW - 180,
                        size: 8.5,
                        color: C.muted,
                        lh: 12,
                      }),
                    ],
                    2
                  ),
                  WT.badge('In progress', 'info'),
                  leftW - 28
                ),
                WT.stepper(['Submitted', 'Verified', 'Assigned', 'Resolved'], leftW - 28, 2),
                WT.divider(leftW - 28),
                WT.textBlock(
                  'Water has been leaking since this morning. The purok hall side is muddy and slippery. Two households have low pressure.',
                  { w: leftW - 28, size: 9, color: C.muted, lh: 14 }
                ),
                WT.photoGrid(leftW - 28, 2),
              ],
            });
            const timeline = WT.card({
              w: leftW,
              title: 'Timeline & audit',
              headerRight: WT.badge('4 events', 'info'),
              children: [
                WT.timeline(
                  [
                    { title: 'Report submitted', meta: 'Juan dela Cruz · 8:10 AM', done: true },
                    { title: 'Verified by BHW', meta: 'Ana Reyes · 9:02 AM', done: true },
                    { title: 'Assigned to repair team', meta: 'Maria Santos · 9:20 AM', done: true },
                    { title: 'Resolution photo uploaded', meta: 'Repair team · 11:40 AM', done: false },
                  ],
                  leftW - 28
                ),
              ],
            });
            const triage = WT.card({
              w: rightW,
              title: 'Triage',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('Status', 'In progress', cw, { select: true }),
                    (cw) => WT.field('Assignee', 'Ana Reyes', cw, { select: true }),
                    (cw) => WT.field('Urgency', 'High', cw, { select: true }),
                    (cw) => WT.field('SLA', 'Due in 18h', cw),
                  ],
                  rightW - 28,
                  2
                ),
                WT.button('Save changes', { w: rightW - 28, h: 36, size: 9.5 }),
              ],
            });
            const contact = WT.card({
              w: rightW,
              title: 'Resident contact',
              children: [
                WT.listCard(
                  [
                    {
                      icon: 'user',
                      title: 'Juan dela Cruz',
                      meta: 'Purok 1 · HH-P1-014',
                      right: 'Resident',
                      tone: 'neutral',
                    },
                    {
                      icon: 'phone',
                      title: '0917 000 0014',
                      meta: 'Preferred: in-app',
                    },
                  ],
                  rightW - 28,
                  { plain: true }
                ),
                WT.notice('Contact details are visible to staff only and are redacted from exports.', 'caution', rightW - 28),
              ],
            });
            const remark = WT.card({
              w: rightW,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'Add a public remark',
              children: [
                WT.field('Remark', 'e.g. Repair team will arrive at 2 PM.', rightW - 28, { area: true }),
                WT.button('Post update', { w: rightW - 28, h: 36, size: 9.5, variant: 'secondary' }),
              ],
            });
            return WT.hstack(
              [WT.vstack([incident, timeline], 16), WT.vstack([triage, contact, remark], 16)],
              16
            );
          },
        }),
    },
    {
      id: 'admin-sources',
      role: 'admin',
      title: 'Water sources',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Sources',
          title: 'Water sources',
          subtitle: 'Manage source profiles, status, QR codes and test schedules.',
          actions: [
            small('Export', { w: 96, icon: 'download' }),
            primary('Add source', { w: 118, icon: 'plus' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search source or purok',
              [WT.chip('All', true), WT.chip('Safe'), WT.chip('Caution'), WT.chip('Unsafe'), WT.chip('Test overdue')],
              [small('Map view', { w: 104, icon: 'map' })],
              w
            );
            const table = WT.tableCard({
              w,
              title: 'Source registry',
              headerRight: WT.badge('10 sources', 'info'),
              headers: ['Source', 'Type', 'Purok', 'Status', 'Last test', 'Next due', 'QR', 'Action'],
              rows: [
                [
                  { title: 'Mabini Deep Well', sub: 'WT-P1-004' },
                  'Deep well',
                  'P1',
                  { badge: 'Safe', tone: 'safe' },
                  '2 days ago',
                  '28 days',
                  { badge: 'Ready', tone: 'info' },
                  'Open',
                ],
                [
                  { title: 'Purok 2 Spring', sub: 'WT-P2-002' },
                  'Spring',
                  'P2',
                  { badge: 'Caution', tone: 'caution' },
                  'Yesterday',
                  '29 days',
                  { badge: 'Ready', tone: 'info' },
                  'Open',
                ],
                [
                  { title: 'Purok 3 Shallow Well', sub: 'WT-P3-006' },
                  'Shallow well',
                  'P3',
                  { badge: 'Unsafe', tone: 'danger' },
                  '3 days ago',
                  '27 days',
                  { badge: 'Ready', tone: 'info' },
                  'Open',
                ],
                [
                  { title: 'Bonifacio Community Tap', sub: 'WT-P3-008' },
                  'Piped supply',
                  'P3',
                  { badge: 'Safe', tone: 'safe' },
                  '5 days ago',
                  '25 days',
                  { badge: 'Ready', tone: 'info' },
                  'Open',
                ],
                [
                  { title: 'Malinis Rain Catchment', sub: 'WT-P5-010' },
                  'Rain catchment',
                  'P5',
                  { badge: 'Caution', tone: 'caution' },
                  '34 days ago',
                  'Overdue 4d',
                  { badge: 'Missing', tone: 'danger' },
                  'Open',
                ],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 1, 0.6, 1, 1, 1, 0.9, 0.7] },
            });
            const pagination = WT.pagination('Showing 1–5 of 10', ['1', '2'], w);
            const stats = WT.statGrid(
              [
                ['Total sources', '10', 'across 5 puroks', 'info'],
                ['Safe', '6', 'last test within 30d', 'safe'],
                ['Caution', '2', 'retest scheduled', 'caution'],
                ['Unsafe', '2', '1 new this week', 'danger'],
              ],
              w,
              4
            );
            const schedule = WT.listCard(
              [
                {
                  icon: 'droplet',
                  title: 'Mabini Deep Well',
                  meta: 'Purok 1 · due in 28 days',
                  right: 'On track',
                  tone: 'safe',
                },
                {
                  icon: 'droplet',
                  title: 'Purok 3 Shallow Well',
                  meta: 'Purok 3 · retest requested',
                  right: 'Due',
                  tone: 'caution',
                },
                {
                  icon: 'droplet',
                  title: 'Malinis Rain Catchment',
                  meta: 'Purok 5 · overdue 4 days',
                  right: 'Overdue',
                  tone: 'danger',
                },
              ],
              w,
              { title: 'Upcoming tests', headerRight: WT.badge('3 this week', 'info') }
            );
            return WT.vstack([toolbar, table, pagination, stats, schedule], 16);
          },
        }),
    },
    {
      id: 'admin-stations',
      role: 'admin',
      title: 'Refilling stations',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Stations',
          title: 'Refilling stations',
          subtitle: 'Track station compliance, prices and inspection schedules.',
          actions: [
            small('Export', { w: 96, icon: 'download' }),
            primary('Add station', { w: 128, icon: 'plus' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search station or street',
              [WT.chip('All', true), WT.chip('Compliant'), WT.chip('For improvement'), WT.chip('Closed')],
              [small('Map view', { w: 104, icon: 'map' })],
              w
            );
            const table = WT.tableCard({
              w,
              title: 'Station registry',
              headerRight: WT.badge('5 stations', 'info'),
              headers: ['Station', 'Purok', 'Price', 'Compliance', 'Last inspection', 'Next due', 'Action'],
              rows: [
                [
                  { title: 'AquaRefill Purok 1', sub: 'Mabini St.' },
                  'P1',
                  '₱25 / 5 gal',
                  { badge: 'Compliant', tone: 'safe' },
                  '8 days ago',
                  '22 days',
                  'Inspect',
                ],
                [
                  { title: 'San Isidro Water Station', sub: 'Rizal Ave.' },
                  'P2',
                  '₱20 / 5 gal',
                  { badge: 'For improvement', tone: 'caution' },
                  '12 days ago',
                  '18 days',
                  'Inspect',
                ],
                [
                  { title: 'Purok 5 Refilling Hub', sub: 'Malinis St.' },
                  'P5',
                  '₱22 / 5 gal',
                  { badge: 'Non-compliant', tone: 'danger' },
                  '31 days ago',
                  'Overdue 1d',
                  'Inspect',
                ],
                [
                  { title: 'Bonifacio Pure Water', sub: 'Bonifacio St.' },
                  'P3',
                  '₱24 / 5 gal',
                  { badge: 'Compliant', tone: 'safe' },
                  '4 days ago',
                  '26 days',
                  'Inspect',
                ],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 0.6, 1, 1.2, 1.2, 1, 0.8] },
            });
            const stats = WT.statGrid(
              [
                ['Stations', '5', '3 compliant', 'info'],
                ['Inspections due', '2', 'this week', 'caution'],
                ['Average score', '86', 'out of 100', 'safe'],
              ],
              w,
              3
            );
            const compliance = WT.card({
              w: 568,
              title: 'Compliance trend',
              subtitle: 'Average inspection score · 6 months',
              headerRight: WT.badge('86 / 100', 'safe'),
              children: [WT.chart(540, 130, [72, 78, 80, 82, 84, 86], ['', '', '', '', '', 'safe'])],
            });
            const queue = WT.listCard(
              [
                {
                  icon: 'station',
                  title: 'Purok 5 Refilling Hub',
                  meta: 'Malinis St. · overdue 1 day',
                  right: 'Overdue',
                  tone: 'danger',
                },
                {
                  icon: 'station',
                  title: 'San Isidro Water Station',
                  meta: 'Rizal Ave. · due in 18 days',
                  right: 'Due',
                  tone: 'caution',
                },
                {
                  icon: 'station',
                  title: 'AquaRefill Purok 1',
                  meta: 'Mabini St. · due in 22 days',
                  right: 'On track',
                  tone: 'safe',
                },
              ],
              568,
              { title: 'Inspection queue' }
            );
            return WT.vstack([toolbar, table, stats, WT.hstack([compliance, queue], 16)], 16);
          },
        }),
    },
    {
      id: 'admin-outages',
      role: 'admin',
      title: 'Outage board',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Outages',
          title: 'Outage board',
          subtitle: 'Post and update water interruptions, ETA and affected puroks.',
          actions: [primary('Post outage', { w: 128, icon: 'plus' })],
          body: (w) => {
            const leftW = 752;
            const rightW = w - leftW - 16;
            const active = WT.card({
              w: leftW,
              fill: C.redSoft,
              stroke: '#F4B8B2',
              title: 'Main line break along National Road',
              subtitle: 'Purok 1, 2 and 3 · 86 households affected',
              headerRight: WT.badge('Active', 'danger'),
              children: [
                WT.rowBetween(
                  WT.textBlock('ETA · 4:00 PM today', {
                    w: 200,
                    size: 9.5,
                    weight: 700,
                    color: C.red,
                    lh: 12,
                  }),
                  link('Edit ETA →', 74),
                  leftW - 28
                ),
                WT.progress(65, leftW - 28, 'danger'),
                WT.textBlock('14 residents confirmed water is still out · last update 18 min ago.', {
                  w: leftW - 28,
                  size: 8,
                  color: C.red,
                  lh: 11,
                }),
              ],
            });
            const recent = WT.tableCard({
              w: leftW,
              title: 'Recent outages',
              headers: ['Outage', 'Puroks', 'Started', 'Duration', 'Status'],
              rows: [
                ['Purok 2 pump repair', 'P2', 'Yesterday 7:00 AM', '5h', { badge: 'Resolved', tone: 'safe' }],
                ['Purok 5 low pressure', 'P5', '3 days ago', '2h', { badge: 'Resolved', tone: 'safe' }],
                ['National Road line break', 'P1, P2, P3', 'Today 7:40 AM', 'Ongoing', { badge: 'Active', tone: 'danger' }],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 0.9, 1.3, 0.8, 1] },
            });
            const confirmations = WT.listCard(
              [
                {
                  icon: 'user',
                  title: 'Purok 1 · 8 households',
                  meta: 'Still no water · 18 min ago',
                  right: 'Out',
                  tone: 'danger',
                },
                {
                  icon: 'user',
                  title: 'Purok 2 · 4 households',
                  meta: 'Still no water · 25 min ago',
                  right: 'Out',
                  tone: 'danger',
                },
                {
                  icon: 'check',
                  title: 'Purok 3 · 2 households',
                  meta: 'Water is back · 32 min ago',
                  right: 'Back',
                  tone: 'safe',
                },
              ],
              leftW,
              { title: 'Resident confirmations', headerRight: WT.badge('14 out', 'danger') }
            );
            const form = WT.card({
              w: rightW,
              title: 'Post an outage',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('Affected puroks', 'Purok 1, 2, 3', cw, { select: true }),
                    (cw) => WT.field('Reason', 'Line break', cw, { select: true }),
                    (cw) => WT.field('Start time', 'Today, 7:40 AM', cw),
                    (cw) => WT.field('ETA', 'Today, 4:00 PM', cw),
                  ],
                  rightW - 28,
                  2
                ),
                WT.field('Public message', 'Repair team is on site. Please store water.', rightW - 28, {
                  area: true,
                }),
                WT.button('Publish outage', { w: rightW - 28, h: 36, size: 9.5 }),
              ],
            });
            const rule = WT.card({
              w: rightW,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'ETA bump rule',
              children: [
                WT.textBlock(
                  'After 3 “still no water” confirmations, the ETA field is highlighted and the admin is prompted to update the board.',
                  { w: rightW - 28, size: 8.5, color: C.muted, lh: 13 }
                ),
              ],
            });
            return WT.hstack(
              [WT.vstack([active, recent, confirmations], 16), WT.vstack([form, rule], 16)],
              16
            );
          },
        }),
    },
    {
      id: 'admin-sanitation',
      role: 'admin',
      title: 'Sanitation scorecards',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Sanitation',
          title: 'Sanitation',
          subtitle: 'Purok compliance, desludging due dates and household follow-up.',
          actions: [
            small('Export', { w: 96, icon: 'download' }),
            primary('New survey', { w: 118, icon: 'plus' }),
          ],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search household or purok',
              [WT.chip('All puroks', true), WT.chip('Due'), WT.chip('Overdue'), WT.chip('Compliant')],
              [small('Filters', { w: 96, icon: 'filter' })],
              w
            );
            const stats = WT.statGrid(
              [
                ['Households surveyed', '25', '100% coverage', 'info'],
                ['Compliant', '21', '84%', 'safe'],
                ['Desludging due', '3', 'next 90 days', 'caution'],
                ['Overdue', '2', 'follow-up needed', 'danger'],
              ],
              w,
              4
            );
            const table = WT.tableCard({
              w: 750,
              title: 'Purok compliance',
              headerRight: WT.badge('This quarter', 'info'),
              headers: ['Purok', 'Households', 'Compliant', 'Score', 'Desludging due'],
              rows: [
                ['Purok 1 – Mabini', '5', '5', { badge: '92%', tone: 'safe' }, '1'],
                ['Purok 2 – Rizal', '5', '4', { badge: '84%', tone: 'caution' }, '1'],
                ['Purok 3 – Bonifacio', '5', '3', { badge: '78%', tone: 'caution' }, '1'],
                ['Purok 4 – Del Pilar', '5', '5', { badge: '96%', tone: 'safe' }, '0'],
                ['Purok 5 – Malinis', '5', '4', { badge: '68%', tone: 'danger' }, '0'],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 1, 1, 1, 1.2] },
            });
            const compliance = WT.card({
              w: 386,
              title: 'Compliance rate',
              headerRight: WT.badge('84%', 'safe'),
              children: [
                WT.chart(358, 120, [70, 74, 76, 80, 78, 82, 84], ['', '', '', '', '', '', 'safe']),
                caption('Target: 90% by Q4.', 358),
              ],
            });
            const queue = WT.listCard(
              [
                {
                  icon: 'water',
                  title: 'HH-P5-022 · waste segregation',
                  meta: 'Purok 5 · due today',
                  right: 'Due',
                  tone: 'caution',
                },
                {
                  icon: 'clock',
                  title: 'HH-P2-009 · desludging',
                  meta: 'Purok 2 · overdue 12d',
                  right: 'Overdue',
                  tone: 'danger',
                },
              ],
              386,
              { title: 'Follow-up queue' }
            );
            const schedule = WT.tableCard({
              w,
              title: 'Desludging schedule',
              headerRight: WT.badge('Next 90 days', 'caution'),
              headers: ['Household', 'Purok', 'Last desludging', 'Due date', 'Status'],
              rows: [
                ['HH-P1-014 · Dela Cruz', 'P1', 'March 2022', 'March 2027', { badge: 'Upcoming', tone: 'info' }],
                ['HH-P2-009 · Reyes', 'P2', 'August 2021', 'August 2026', { badge: 'Overdue 12d', tone: 'danger' }],
                ['HH-P3-017 · Cruz', 'P3', 'January 2023', 'January 2028', { badge: 'On track', tone: 'safe' }],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 0.7, 1.2, 1.1, 1] },
            });
            return WT.vstack(
              [toolbar, stats, WT.hstack([table, WT.vstack([compliance, queue], 16)], 16), schedule],
              16
            );
          },
        }),
    },
    {
      id: 'admin-health',
      role: 'admin',
      title: 'Health correlation',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Health',
          title: 'Health & water',
          subtitle: 'Water–health risk by purok and anonymised illness counts.',
          actions: [primary('Log cases', { w: 118, icon: 'plus' })],
          body: (w) => {
            const toolbar = WT.toolbar(
              'Search purok',
              [WT.chip('This week', true), WT.chip('Last 4 weeks'), WT.chip('Purok 1'), WT.chip('Purok 3')],
              [small('Refresh', { w: 98, icon: 'sync' })],
              w
            );
            const stats = WT.statGrid(
              [
                ['Purok 1', '62', 'moderate risk', 'caution'],
                ['Purok 2', '48', 'low risk', 'safe'],
                ['Purok 3', '78', 'high risk', 'danger'],
                ['Purok 5', '34', 'low risk', 'safe'],
              ],
              w,
              4
            );
            const risk = WT.card({
              w: 750,
              title: 'Risk by purok',
              subtitle: '4-week illness cases + complaints + unsafe tests',
              headerRight: WT.badge('Anonymised', 'info'),
              children: [
                WT.chart(722, 156, [34, 48, 78, 42, 34], ['safe', '', 'danger', '', 'safe']),
                WT.legend(
                  [
                    { label: 'Low', color: C.green },
                    { label: 'Moderate', color: '#D99A1C' },
                    { label: 'High', color: C.red },
                  ],
                  722
                ),
              ],
            });
            const illness = WT.tableCard({
              w: 386,
              title: 'Illness cases · 4 weeks',
              headers: ['Purok', 'Cases', 'Trend', 'Risk'],
              rows: [
                ['Purok 1', '12', { badge: 'Up', tone: 'caution' }, { badge: 'Moderate', tone: 'caution' }],
                ['Purok 2', '7', { badge: 'Flat', tone: 'neutral' }, { badge: 'Low', tone: 'safe' }],
                ['Purok 3', '16', { badge: 'Up', tone: 'danger' }, { badge: 'High', tone: 'danger' }],
                ['Purok 5', '5', { badge: 'Down', tone: 'safe' }, { badge: 'Low', tone: 'safe' }],
              ],
              tableOpts: { rowH: 40, widths: [1, 0.8, 0.8, 1.2] },
            });
            const ages = WT.tableCard({
              w: 568,
              title: 'Age band breakdown',
              headers: ['Age band', 'Cases', 'Trend'],
              rows: [
                ['0–4', '6', { badge: 'Up', tone: 'caution' }],
                ['5–17', '8', { badge: 'Flat', tone: 'neutral' }],
                ['18+', '11', { badge: 'Down', tone: 'safe' }],
              ],
              tableOpts: { rowH: 40, widths: [1.4, 1, 1] },
            });
            const guidance = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Boil drinking water',
                  meta: '1 minute rolling boil',
                },
                {
                  icon: 'water',
                  title: 'Clean storage containers',
                  meta: 'Cover and rinse weekly',
                },
                {
                  icon: 'shield',
                  title: 'Wash hands with soap',
                  meta: 'Before eating and after toilet',
                },
              ],
              568,
              { title: 'Prevention guidance' }
            );
            const privacy = WT.card({
              w,
              fill: C.lineSoft,
              stroke: C.line,
              title: 'Privacy guardrail',
              subtitle: 'Only purok, age band, sex and onset week are stored.',
              headerRight: WT.iconBlock('shield', 22, C.waterDark),
              children: [
                WT.textBlock('No names, addresses or household links are stored in health records.', {
                  w: w - 28,
                  size: 8.5,
                  color: C.muted,
                  lh: 13,
                }),
              ],
            });
            return WT.vstack(
              [
                toolbar,
                stats,
                WT.hstack([risk, illness], 16),
                WT.hstack([ages, guidance], 16),
                privacy,
              ],
              16
            );
          },
        }),
    },
    {
      id: 'admin-users',
      role: 'admin',
      title: 'Users & approvals',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Users',
          title: 'Users & approvals',
          subtitle: 'Approve BHW accounts, manage roles and review resident access.',
          actions: [primary('Invite staff', { w: 118, icon: 'plus' })],
          body: (w) => {
            const tabs = WT.tabs(
              [
                { label: 'Staff', count: 7 },
                { label: 'Residents', count: 15 },
                { label: 'Pending', count: 1 },
              ],
              w,
              0
            );
            const toolbar = WT.toolbar(
              'Search name, email or purok',
              [WT.chip('All', true), WT.chip('BHW'), WT.chip('Admin'), WT.chip('Suspended')],
              [small('Export', { w: 96, icon: 'download' })],
              w
            );
            const pending = WT.card({
              w,
              fill: C.amberSoft,
              stroke: '#F2D29B',
              title: '1 pending BHW account',
              subtitle: 'Liza Mercado · Purok 2 · requested 2 days ago',
              headerRight: WT.hstack(
                [small('Review', { w: 92, icon: 'eye' }), primary('Approve', { w: 98, icon: 'check' })],
                8
              ),
              children: [],
            });
            const table = WT.tableCard({
              w,
              title: 'Staff accounts',
              headerRight: WT.badge('7 staff', 'info'),
              headers: ['Name', 'Role', 'Purok', 'Status', 'Last active', 'Action'],
              rows: [
                [
                  { title: 'Maria Santos', sub: 'admin@watertrack.ph' },
                  { badge: 'Admin', tone: 'dark' },
                  'P1',
                  { badge: 'Active', tone: 'safe' },
                  'Today',
                  'Edit',
                ],
                [
                  { title: 'Ana Reyes', sub: 'bhw1@watertrack.ph' },
                  { badge: 'BHW', tone: 'info' },
                  'P1',
                  { badge: 'Active', tone: 'safe' },
                  'Today',
                  'Edit',
                ],
                [
                  { title: 'Ben Cruz', sub: 'bhw2@watertrack.ph' },
                  { badge: 'BHW', tone: 'info' },
                  'P2',
                  { badge: 'Active', tone: 'safe' },
                  'Yesterday',
                  'Edit',
                ],
                [
                  { title: 'Cita Lim', sub: 'bhw3@watertrack.ph' },
                  { badge: 'BHW', tone: 'info' },
                  'P3',
                  { badge: 'Active', tone: 'safe' },
                  '2 days ago',
                  'Edit',
                ],
                [
                  { title: 'Dario Gomez', sub: 'bhw4@watertrack.ph' },
                  { badge: 'BHW', tone: 'info' },
                  'P4',
                  { badge: 'Suspended', tone: 'danger' },
                  '1 week ago',
                  'Edit',
                ],
              ],
              tableOpts: { rowH: 40, widths: [1.8, 0.8, 0.6, 1, 1, 0.7] },
            });
            const pagination = WT.pagination('Showing 1–5 of 7 staff', ['1', '2'], w);
            const permissions = WT.listCard(
              [
                {
                  icon: 'shield',
                  title: 'Admin',
                  meta: 'Full access · users, settings, exports',
                  right: '1 user',
                  tone: 'dark',
                },
                {
                  icon: 'droplet',
                  title: 'BHW / Inspector',
                  meta: 'Field tests, tickets, surveys',
                  right: '6 users',
                  tone: 'info',
                },
                {
                  icon: 'user',
                  title: 'Resident',
                  meta: 'Pulse, reports, advisories',
                  right: '15 users',
                  tone: 'neutral',
                },
              ],
              568,
              { title: 'Role permissions' }
            );
            const recent = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Ana Reyes signed in',
                  meta: 'Purok 1 · Today 9:12 AM',
                  right: 'Active',
                  tone: 'safe',
                },
                {
                  icon: 'user',
                  title: 'Dario Gomez suspended',
                  meta: 'By Maria Santos · 1 week ago',
                  right: 'Changed',
                  tone: 'danger',
                },
              ],
              568,
              { title: 'Recent access changes' }
            );
            return WT.vstack(
              [
                tabs,
                toolbar,
                pending,
                table,
                pagination,
                WT.hstack([permissions, recent], 16),
              ],
              16
            );
          },
        }),
    },
    {
      id: 'admin-settings',
      role: 'admin',
      title: 'Barangay settings',
      device: 'desktop',
      render: () =>
        WT.desktopShell({
          active: 'Settings',
          title: 'Barangay settings',
          subtitle: 'Water thresholds, operations, SMS fallback, privacy and barangay identity.',
          actions: [small('Reset', { w: 84 }), primary('Save settings', { w: 128, icon: 'check' })],
          body: (w) => {
            const leftW = 568;
            const rightW = w - leftW - 16;
            const thresholds = WT.card({
              w: leftW,
              title: 'Water quality thresholds',
              subtitle: 'Used by every BHW test and source status badge.',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('Minimum pH', '6.5', cw),
                    (cw) => WT.field('Maximum pH', '8.5', cw),
                    (cw) => WT.field('Turbidity limit (NTU)', '5', cw),
                    (cw) => WT.field('Minimum chlorine (mg/L)', '0.2', cw),
                    (cw) => WT.field('Maximum chlorine (mg/L)', '1.5', cw),
                    (cw) => WT.field('Pulse cluster threshold', '3', cw),
                  ],
                  leftW - 28,
                  2
                ),
              ],
            });
            const operations = WT.card({
              w: leftW,
              title: 'Operations',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('Source test interval (days)', '30', cw),
                    (cw) => WT.field('Station inspection interval', '30', cw),
                    (cw) => WT.field('Desludging interval (years)', '5', cw),
                    (cw) => WT.field('Auto-close resolved tickets', '7', cw),
                    (cw) => WT.field('ETA bump confirmations', '3', cw),
                    (cw) => WT.field('Pulse cluster window (hours)', '6', cw),
                  ],
                  leftW - 28,
                  2
                ),
              ],
            });
            const sms = WT.card({
              w: rightW,
              title: 'SMS fallback',
              subtitle: 'Shown when a resident has no data connection.',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('SMS hotline number', '0917 000 0000', cw),
                    (cw) => WT.field('Fallback enabled', 'On', cw, { select: true }),
                  ],
                  rightW - 28,
                  2
                ),
                WT.notice('SMS uses the phone’s composer. No gateway is required for the fallback link.', 'info', rightW - 28),
              ],
            });
            const privacy = WT.card({
              w: rightW,
              title: 'Privacy & retention',
              children: [
                WT.formGrid(
                  [
                    (cw) => WT.field('Retention period (days)', '365', cw),
                    (cw) => WT.field('Health data access', 'BHW + Admin', cw, { select: true }),
                  ],
                  rightW - 28,
                  2
                ),
                WT.notice('Health data is anonymised at source. Do not add names or addresses.', 'caution', rightW - 28),
              ],
            });
            const profile = WT.listCard(
              [
                {
                  icon: 'shield',
                  title: 'Barangay San Isidro',
                  meta: 'Los Baños, Laguna · 14.1691, 121.2411',
                  right: 'Read-only',
                  tone: 'neutral',
                },
                {
                  icon: 'phone',
                  title: '0917 000 0000',
                  meta: 'Public hotline',
                },
              ],
              rightW,
              { title: 'Barangay profile' }
            );
            const emergency = WT.card({
              w,
              fill: C.redSoft,
              stroke: '#F4B8B2',
              title: 'Emergency mode',
              subtitle: 'Show a persistent emergency banner to all residents and BHWs.',
              headerRight: WT.toggle(false, '', 40),
              children: [
                WT.textBlock(
                  'Use only for floods, major line breaks or contamination events. The banner links to the latest advisory and SMS fallback.',
                  { w: w - 28, size: 8.5, color: C.red, lh: 13 }
                ),
              ],
            });
            return WT.vstack(
              [
                WT.hstack([WT.vstack([thresholds, operations], 16), WT.vstack([sms, privacy, profile], 16)], 16),
                emergency,
              ],
              16
            );
          },
        }),
    }
  );
})();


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


/* ==========================================================================
   WaterTrack Figma design generator · plugin entry
   Generates a native Figma file from the same screen data used by the
   browser preview. Run from Figma Desktop: Plugins → Development →
   Import plugin from manifest…
   ========================================================================== */

(function () {
  const WT = globalThis.WT;
  if (!WT || !WT.screens) {
    figma.notify('WaterTrack design data is missing.', { error: true });
    figma.closePlugin();
    return;
  }

  const FONT_CANDIDATES = [
    {
      family: 'Inter',
      regular: 'Regular',
      medium: 'Medium',
      semibold: 'Semi Bold',
      bold: 'Bold',
      extrabold: 'Extra Bold',
    },
    {
      family: 'Roboto',
      regular: 'Regular',
      medium: 'Medium',
      semibold: 'Medium',
      bold: 'Bold',
      extrabold: 'Bold',
    },
  ];

  let FONT = FONT_CANDIDATES[0];

  // Single-page screen board layout.
  const BOARD_W = 3140;
  const BOARD_MARGIN = 80;
  const BOARD_CONTENT_W = BOARD_W - BOARD_MARGIN * 2;
  const MOBILE_W = 390;
  const MOBILE_H = 844;
  const DESKTOP_W = 1440;
  const DESKTOP_H = 900;
  const MOBILE_COLS = 6;
  const MOBILE_GAP_X = 80;
  const MOBILE_GAP_Y = 110;
  const DESKTOP_COLS = 2;
  const DESKTOP_GAP_X = 100;
  const DESKTOP_GAP_Y = 120;
  const SECTION_FRAMES_Y = 140;
  const SECTION_BOTTOM_GAP = 80;

  function hexToRgb(hex) {
    const value = String(hex || '#000000').replace('#', '');
    const full =
      value.length === 3
        ? value
            .split('')
            .map((part) => part + part)
            .join('')
        : value.padEnd(6, '0').slice(0, 6);
    return {
      r: parseInt(full.slice(0, 2), 16) / 255,
      g: parseInt(full.slice(2, 4), 16) / 255,
      b: parseInt(full.slice(4, 6), 16) / 255,
    };
  }

  function solid(hex, opacity = 1) {
    return { type: 'SOLID', color: hexToRgb(hex), opacity };
  }

  function setFill(node, hex, opacity = 1) {
    node.fills = [solid(hex, opacity)];
    return node;
  }

  function setStroke(node, hex, weight = 1) {
    node.strokes = [solid(hex)];
    node.strokeWeight = weight;
    return node;
  }

  function fontStyle(weight) {
    return FONT[weight] || FONT.regular;
  }

  function makeText(content, opts = {}) {
    const node = figma.createText();
    node.name = opts.name || String(content).slice(0, 48) || 'Text';
    node.fontName = { family: FONT.family, style: fontStyle(opts.weight || 'regular') };
    node.fontSize = opts.size || 14;
    node.characters = String(content);
    node.fills = [solid(opts.color || '#243B53', opts.opacity == null ? 1 : opts.opacity)];
    if (opts.lineHeight) {
      node.lineHeight = { unit: 'PIXELS', value: opts.lineHeight };
    }
    if (opts.letterSpacing) {
      node.letterSpacing = { unit: 'PERCENT', value: opts.letterSpacing };
    }
    if (opts.align) {
      node.textAlignHorizontal = opts.align;
    }
    if (opts.width) {
      node.textAutoResize = 'HEIGHT';
      node.resize(opts.width, node.height);
    }
    if (opts.x != null) node.x = opts.x;
    if (opts.y != null) node.y = opts.y;
    return node;
  }

  function makeRect(opts = {}) {
    const node = figma.createRectangle();
    node.name = opts.name || 'Rectangle';
    node.resize(opts.w || 100, opts.h || 100);
    node.x = opts.x || 0;
    node.y = opts.y || 0;
    node.cornerRadius = opts.radius || 0;
    node.fills = opts.fill ? [solid(opts.fill, opts.opacity == null ? 1 : opts.opacity)] : [];
    if (opts.stroke) {
      node.strokes = [solid(opts.stroke)];
      node.strokeWeight = opts.strokeWeight || 1;
    }
    return node;
  }

  function makeEllipse(opts = {}) {
    const node = figma.createEllipse();
    node.name = opts.name || 'Ellipse';
    node.resize(opts.w || 100, opts.h || 100);
    node.x = opts.x || 0;
    node.y = opts.y || 0;
    node.fills = opts.fill ? [solid(opts.fill, opts.opacity == null ? 1 : opts.opacity)] : [];
    return node;
  }

  function makeFrame(opts = {}) {
    const node = figma.createFrame();
    node.name = opts.name || 'Frame';
    node.resize(opts.w || 100, opts.h || 100);
    node.x = opts.x || 0;
    node.y = opts.y || 0;
    node.cornerRadius = opts.radius || 0;
    node.fills = opts.fill ? [solid(opts.fill, opts.opacity == null ? 1 : opts.opacity)] : [];
    node.clipsContent = !!opts.clip;
    if (opts.stroke) {
      node.strokes = [solid(opts.stroke)];
      node.strokeWeight = opts.strokeWeight || 1;
    }
    return node;
  }

  async function loadFonts() {
    for (const candidate of FONT_CANDIDATES) {
      const styles = [candidate.regular, candidate.medium, candidate.semibold, candidate.bold, candidate.extrabold];
      try {
        await Promise.all(
          [...new Set(styles)].map((style) =>
            figma.loadFontAsync({ family: candidate.family, style })
          )
        );
        FONT = candidate;
        return;
      } catch (error) {
        // Try the next font family.
      }
    }
    throw new Error('Could not load Inter or Roboto. Install one of these fonts and try again.');
  }

  function absorbPageIntoFrame(frame) {
    const parent = frame.parent;
    if (!parent || !parent.children) return;
    parent.children.slice().forEach((node) => {
      if (node !== frame) {
        try {
          frame.appendChild(node);
        } catch (error) {
          // Ignore nodes that cannot be reparented.
        }
      }
    });
  }

  async function makePage(name) {
    const page = figma.createPage();
    await figma.setCurrentPageAsync(page);
    page.name = name;
    page.backgrounds = [solid('#F5F8FB')];
    return page;
  }

  let scratchPage = null;

  async function removeExistingPages() {
    const existing = figma.root.children.filter((page) => page.name.indexOf('WT · ') === 0);
    if (!existing.length) return;
    let other = figma.root.children.find((page) => existing.indexOf(page) === -1);
    if (!other) {
      scratchPage = figma.createPage();
      scratchPage.name = 'WT · Scratch';
      other = scratchPage;
    }
    await figma.setCurrentPageAsync(other);
    existing.forEach((page) => {
      try {
        page.remove();
      } catch (error) {
        // Ignore a page that cannot be removed.
      }
    });
  }

  function boardText(parent, text, opts) {
    const node = makeText(text, opts);
    const x = node.x;
    const y = node.y;
    parent.appendChild(node);
    node.x = x;
    node.y = y;
    return node;
  }

  function boardRect(parent, opts) {
    const node = makeRect(opts);
    const x = node.x;
    const y = node.y;
    parent.appendChild(node);
    node.x = x;
    node.y = y;
    return node;
  }

  function addScreenLabelTo(board, screen, index, x, y) {
    boardText(board, `${String(index).padStart(2, '0')} · ${screen.title}`, {
      size: 13,
      weight: 'bold',
      color: '#0F1F2E',
      x,
      y: y - 34,
      name: `Label · ${screen.id}`,
    });
    boardText(board, `${screen.id} · ${WT.meta.device[screen.device]}`, {
      size: 9.5,
      weight: 'regular',
      color: '#627D98',
      x,
      y: y - 17,
      name: `Meta · ${screen.id}`,
    });
  }

  function addSectionHeader(section, opts, y) {
    boardText(section, opts.label, {
      size: 9,
      weight: 'bold',
      color: '#0288D1',
      x: 0,
      y,
      letterSpacing: 8,
      name: `Section label · ${opts.title}`,
    });
    boardText(section, opts.title, {
      size: 26,
      weight: 'extrabold',
      color: '#0F1F2E',
      x: 0,
      y: y + 18,
      name: `Section title · ${opts.title}`,
    });
    boardText(section, opts.subtitle, {
      size: 12,
      weight: 'regular',
      color: '#627D98',
      x: 0,
      y: y + 54,
      width: 1400,
      lineHeight: 18,
      name: `Section subtitle · ${opts.title}`,
    });
    boardRect(section, {
      x: BOARD_CONTENT_W - 160,
      y: y + 18,
      w: 160,
      h: 28,
      radius: 14,
      fill: '#E6F4FB',
      stroke: '#B9E2F5',
      name: `Section count · ${opts.title}`,
    });
    boardText(section, opts.count, {
      size: 9.5,
      weight: 'bold',
      color: '#01579B',
      x: BOARD_CONTENT_W - 160,
      y: y + 26,
      width: 160,
      align: 'CENTER',
      name: `Section count text · ${opts.title}`,
    });
    boardRect(section, {
      x: 0,
      y: y + 92,
      w: BOARD_CONTENT_W,
      h: 1,
      fill: '#D9E2EC',
      name: `Section rule · ${opts.title}`,
    });
  }

  function createSectionFrame(board, opts, startY, height) {
    const section = makeFrame({
      w: BOARD_CONTENT_W,
      h: height,
      name: `Section · ${opts.title}`,
    });
    board.appendChild(section);
    section.x = BOARD_MARGIN;
    section.y = startY;
    section.fills = [];
    section.clipsContent = false;
    return section;
  }

  function layoutMobileSection(board, opts, startY) {
    if (!opts.screens.length) return startY;
    const rows = Math.ceil(opts.screens.length / MOBILE_COLS);
    const height =
      SECTION_FRAMES_Y +
      rows * (MOBILE_H + MOBILE_GAP_Y) -
      MOBILE_GAP_Y +
      SECTION_BOTTOM_GAP;
    const section = createSectionFrame(board, opts, startY, height);
    addSectionHeader(section, opts, 0);
    opts.screens.forEach((screen, index) => {
      const column = index % MOBILE_COLS;
      const row = Math.floor(index / MOBILE_COLS);
      const x = column * (MOBILE_W + MOBILE_GAP_X);
      const y = SECTION_FRAMES_Y + row * (MOBILE_H + MOBILE_GAP_Y);
      addScreenLabelTo(section, screen, opts.startIndex + index, x, y);
      const node = createScreenNode(screen);
      section.appendChild(node);
      node.x = x;
      node.y = y;
    });
    return startY + height;
  }

  function layoutDesktopSection(board, opts, startY) {
    if (!opts.screens.length) return startY;
    const rows = Math.ceil(opts.screens.length / DESKTOP_COLS);
    const height =
      SECTION_FRAMES_Y +
      rows * (DESKTOP_H + DESKTOP_GAP_Y) -
      DESKTOP_GAP_Y +
      SECTION_BOTTOM_GAP;
    const section = createSectionFrame(board, opts, startY, height);
    addSectionHeader(section, opts, 0);
    opts.screens.forEach((screen, index) => {
      const column = index % DESKTOP_COLS;
      const row = Math.floor(index / DESKTOP_COLS);
      const x = column * (DESKTOP_W + DESKTOP_GAP_X);
      const y = SECTION_FRAMES_Y + row * (DESKTOP_H + DESKTOP_GAP_Y);
      addScreenLabelTo(section, screen, opts.startIndex + index, x, y);
      const node = createScreenNode(screen);
      section.appendChild(node);
      node.x = x;
      node.y = y;
    });
    return startY + height;
  }

  function layoutSharedSection(board, opts, startY) {
    if (!opts.screens.length) return startY;
    const height = SECTION_FRAMES_Y + DESKTOP_H + SECTION_BOTTOM_GAP;
    const section = createSectionFrame(board, opts, startY, height);
    addSectionHeader(section, opts, 0);
    const mobile = opts.screens.find((screen) => screen.device === 'mobile');
    const desktop = opts.screens.find((screen) => screen.device === 'desktop');
    const y = SECTION_FRAMES_Y;
    if (mobile) {
      addScreenLabelTo(section, mobile, opts.startIndex, 0, y);
      const node = createScreenNode(mobile);
      section.appendChild(node);
      node.x = 0;
      node.y = y;
    }
    if (desktop) {
      const x = MOBILE_W + 100;
      addScreenLabelTo(section, desktop, opts.startIndex + (mobile ? 1 : 0), x, y);
      const node = createScreenNode(desktop);
      section.appendChild(node);
      node.x = x;
      node.y = y;
    }
    return startY + height;
  }

  function decodeEntities(value) {
    return String(value == null ? '' : value)
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (match, number) => String.fromCharCode(parseInt(number, 10)));
  }

  function parseAttrs(text) {
    const attrs = {};
    const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
    let match;
    while ((match = re.exec(text))) {
      attrs[match[1]] = match[2];
    }
    return attrs;
  }

  function parseTransform(transform, parent) {
    const out = { tx: parent.tx, ty: parent.ty, sx: parent.sx, sy: parent.sy };
    if (!transform) return out;
    const re = /(translate|scale)\(([^)]+)\)/g;
    let match;
    while ((match = re.exec(transform))) {
      const values = match[2]
        .split(/[ ,]+/)
        .map((value) => parseFloat(value))
        .filter((value) => !Number.isNaN(value));
      if (!values.length) continue;
      if (match[1] === 'translate') {
        out.tx += out.sx * values[0];
        out.ty += out.sy * (values.length > 1 ? values[1] : 0);
      } else {
        const sx = values[0];
        const sy = values.length > 1 ? values[1] : sx;
        out.sx *= sx;
        out.sy *= sy;
      }
    }
    return out;
  }

  function splitSvgText(svg) {
    const texts = [];
    const stack = [{ tx: 0, ty: 0, sx: 1, sy: 1 }];
    const tagRe = /<g\b([^>]*)>|<\/g>|<text\b([^>]*)>([\s\S]*?)<\/text>/g;
    let match;
    while ((match = tagRe.exec(svg))) {
      if (match[1] != null) {
        const attrs = parseAttrs(match[1]);
        stack.push(parseTransform(attrs.transform, stack[stack.length - 1]));
      } else if (match[0] === '</g>') {
        if (stack.length > 1) stack.pop();
      } else if (match[2] != null) {
        const attrs = parseAttrs(match[2]);
        const parent = stack[stack.length - 1];
        const size = parseFloat(attrs['font-size'] || 13);
        const weight = parseInt(attrs['font-weight'] || 400, 10);
        const color = attrs.fill && attrs.fill !== 'none' ? attrs.fill : '#243B53';
        const opacity = attrs.opacity == null ? 1 : parseFloat(attrs.opacity);
        const letter = attrs['letter-spacing'];
        const letterSpacing = letter
          ? letter.indexOf('em') !== -1
            ? parseFloat(letter) * 100
            : parseFloat(letter)
          : null;
        const inner = match[3];
        const tspans = [];
        const tspanRe = /<tspan\b([^>]*)>([\s\S]*?)<\/tspan>/g;
        let tspan;
        while ((tspan = tspanRe.exec(inner))) {
          tspans.push({ attrs: parseAttrs(tspan[1]), text: decodeEntities(tspan[2]) });
        }
        let content;
        let lineHeight;
        if (tspans.length) {
          content = tspans.map((item) => item.text).join('\n');
          const dys = tspans
            .map((item) => parseFloat(item.attrs.dy || 0))
            .filter((value) => value > 0);
          lineHeight = dys.length ? dys[0] : Math.round(size * 1.45);
        } else {
          content = decodeEntities(inner);
          lineHeight = Math.round(size * 1.45);
        }
        texts.push({
          x: parent.tx + parent.sx * parseFloat(attrs.x || 0),
          y: parent.ty + parent.sy * parseFloat(attrs.y || 0),
          size,
          weight,
          color,
          opacity: Number.isNaN(opacity) ? 1 : opacity,
          anchor: attrs['text-anchor'] || 'start',
          letterSpacing: Number.isNaN(letterSpacing) ? null : letterSpacing,
          lineHeight,
          text: content,
        });
      }
    }
    return {
      shapesSvg: svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, ''),
      texts,
    };
  }

  function isContentText(info, shellType) {
    if (shellType === 'mobile') return info.y >= 84 && info.y < 812;
    if (shellType === 'auth') return info.y >= 44 && info.y < 812;
    return info.x >= 264 && info.y >= 104 && info.y < 876;
  }

  function contentRectFor(shellType) {
    if (shellType === 'mobile') return { x: 0, y: 84, w: 390, h: 704 };
    if (shellType === 'auth') return { x: 0, y: 44, w: 390, h: 756 };
    return { x: 264, y: 104, w: 1152, h: 760 };
  }

  function addNativeText(parent, info, offsetX = 0, offsetY = 0) {
    const node = figma.createText();
    node.name = `Text · ${info.text.replace(/\s+/g, ' ').slice(0, 44)}`;
    node.fontName = { family: FONT.family, style: fontStyle(weightName(info.weight)) };
    node.fontSize = info.size;
    node.characters = info.text;
    node.fills = [solid(info.color, info.opacity)];
    if (info.lineHeight) {
      node.lineHeight = { unit: 'PIXELS', value: info.lineHeight };
    }
    if (info.letterSpacing) {
      node.letterSpacing = { unit: 'PERCENT', value: info.letterSpacing };
    }
    node.textAutoResize = 'WIDTH_AND_HEIGHT';
    if (info.anchor === 'middle') node.textAlignHorizontal = 'CENTER';
    else if (info.anchor === 'end') node.textAlignHorizontal = 'RIGHT';
    const textWidth = node.width;
    parent.appendChild(node);
    if (info.anchor === 'middle') {
      node.x = info.x - textWidth / 2 - offsetX;
    } else if (info.anchor === 'end') {
      node.x = info.x - textWidth - offsetX;
    } else {
      node.x = info.x - offsetX;
    }
    const baselineOffset = info.lineHeight
      ? (info.lineHeight - info.size) / 2 + info.size * 0.8
      : info.size * 0.8;
    node.y = info.y - baselineOffset - offsetY;
  }

  function weightName(weight) {
    if (weight >= 800) return 'extrabold';
    if (weight >= 700) return 'bold';
    if (weight >= 600) return 'semibold';
    if (weight >= 500) return 'medium';
    return 'regular';
  }

  function createScreenNode(screen) {
    const svg = screen.render();
    const shellType = WT.lastShell ? WT.lastShell.type : screen.device === 'desktop' ? 'desktop' : 'mobile';
    const { shapesSvg, texts } = splitSvgText(svg);
    const node = figma.createNodeFromSvg(shapesSvg);
    node.name = `${screen.id} · ${screen.title}`;
    node.clipsContent = true;

    const contentRect = contentRectFor(shellType);
    const contentFrame = figma.createFrame();
    contentFrame.name = 'Content text (clipped)';
    contentFrame.resize(contentRect.w, contentRect.h);
    contentFrame.x = contentRect.x;
    contentFrame.y = contentRect.y;
    contentFrame.fills = [];
    contentFrame.clipsContent = true;
    node.appendChild(contentFrame);

    texts.forEach((info) => {
      if (!info.text || !info.text.trim()) return;
      try {
        if (isContentText(info, shellType)) {
          addNativeText(contentFrame, info, contentRect.x, contentRect.y);
        } else {
          addNativeText(node, info);
        }
      } catch (error) {
        // Keep the imported shape layer even if one text layer fails.
      }
    });
    return node;
  }

  async function createCover() {
    const page = await makePage('WT · 00 Cover');
    page.backgrounds = [solid('#081826')];
    const cover = makeFrame({
      w: 1440,
      h: 900,
      fill: '#081826',
      clip: true,
      name: 'Cover',
    });
    cover.x = 0;
    cover.y = 0;

    const glowA = makeEllipse({
      x: 940,
      y: -220,
      w: 720,
      h: 720,
      fill: '#0288D1',
      opacity: 0.2,
      name: 'Water glow',
    });
    const glowB = makeEllipse({
      x: -220,
      y: 600,
      w: 560,
      h: 560,
      fill: '#00897B',
      opacity: 0.12,
      name: 'Teal glow',
    });
    cover.appendChild(glowA);
    cover.appendChild(glowB);

    const mark = makeRect({
      x: 96,
      y: 92,
      w: 72,
      h: 72,
      radius: 22,
      fill: '#0288D1',
      name: 'Brand mark',
    });
    cover.appendChild(mark);
    cover.appendChild(
      makeText('W', {
        size: 36,
        weight: 'extrabold',
        color: '#FFFFFF',
        x: 113,
        y: 106,
        name: 'Brand letter',
      })
    );
    cover.appendChild(
      makeText('WaterTrack', {
        size: 28,
        weight: 'extrabold',
        color: '#FFFFFF',
        x: 190,
        y: 108,
        name: 'Brand name',
      })
    );
    cover.appendChild(
      makeText('Barangay San Isidro · Los Baños, Laguna', {
        size: 12,
        weight: 'regular',
        color: '#9FB6C9',
        x: 190,
        y: 145,
        name: 'Barangay',
      })
    );

    cover.appendChild(
      makeText('Clean water.\nSafer barangay.', {
        size: 64,
        weight: 'extrabold',
        color: '#FFFFFF',
        lineHeight: 68,
        x: 96,
        y: 232,
        name: 'Cover title',
      })
    );
    cover.appendChild(
      makeText(
        'A complete high-fidelity design system for the WaterTrack mobile PWA and barangay admin console. Built from the same screen data as the interactive wireframe board and the React application.',
        {
          size: 16,
          weight: 'regular',
          color: '#B7CAD9',
          lineHeight: 26,
          width: 650,
          x: 96,
          y: 396,
          name: 'Cover description',
        }
      )
    );

    const stats = [
      ['41', 'editable screens'],
      ['3', 'roles + shared'],
      ['2', 'device layouts'],
    ];
    stats.forEach(([value, label], index) => {
      const x = 96 + index * 236;
      const card = makeRect({
        x,
        y: 540,
        w: 212,
        h: 108,
        radius: 18,
        fill: '#FFFFFF',
        opacity: 0.06,
        stroke: '#FFFFFF',
        strokeWeight: 1,
        name: `Stat · ${label}`,
      });
      card.strokes = [solid('#FFFFFF', 0.14)];
      cover.appendChild(card);
      cover.appendChild(
        makeText(value, {
          size: 34,
          weight: 'extrabold',
          color: '#FFFFFF',
          x: x + 18,
          y: 560,
          name: `Stat value · ${label}`,
        })
      );
      cover.appendChild(
        makeText(label, {
          size: 11,
          weight: 'medium',
          color: '#B7CAD9',
          x: x + 18,
          y: 608,
          name: `Stat label · ${label}`,
        })
      );
    });

    const palette = [
      ['Water', '#0288D1'],
      ['Safe', '#2E7D32'],
      ['Caution', '#B26A00'],
      ['Danger', '#C62828'],
      ['Ink', '#0F1F2E'],
      ['Surface', '#F5F8FB'],
    ];
    palette.forEach(([label, color], index) => {
      const x = 96 + index * 102;
      cover.appendChild(
        makeRect({
          x,
          y: 704,
          w: 72,
          h: 72,
          radius: 16,
          fill: color,
          stroke: color === '#F5F8FB' ? '#D9E2EC' : color,
          name: `Palette · ${label}`,
        })
      );
      cover.appendChild(
        makeText(label, {
          size: 9,
          weight: 'semibold',
          color: '#B7CAD9',
          x,
          y: 786,
          name: `Palette label · ${label}`,
        })
      );
    });

    const card = makeRect({
      x: 860,
      y: 232,
      w: 484,
      h: 392,
      radius: 24,
      fill: '#FFFFFF',
      opacity: 0.06,
      stroke: '#FFFFFF',
      strokeWeight: 1,
      name: 'How to use card',
    });
    card.strokes = [solid('#FFFFFF', 0.14)];
    cover.appendChild(card);
    cover.appendChild(
      makeText('How to use this file', {
        size: 20,
        weight: 'extrabold',
        color: '#FFFFFF',
        x: 892,
        y: 264,
        name: 'How to use title',
      })
    );
    const steps = [
      '01   Open the role pages: Public, Resident, BHW, Admin and Shared.',
      '02   Every frame is 390 × 844 or 1440 × 900. Text, icons and cards are editable.',
      '03   Reuse the native components and local styles from the Foundations and Components pages.',
      '04   Select a frame and press Shift + 2 to zoom to it. Use the Screen index for IDs and flows.',
    ];
    steps.forEach((step, index) => {
      cover.appendChild(
        makeText(step, {
          size: 11,
          weight: 'regular',
          color: '#CFE0EC',
          lineHeight: 18,
          width: 408,
          x: 892,
          y: 308 + index * 64,
          name: `Step ${index + 1}`,
        })
      );
    });
    cover.appendChild(
      makeText('Generated with the WaterTrack Figma plugin · v1.0.0', {
        size: 9,
        weight: 'medium',
        color: '#7E99AD',
        x: 96,
        y: 848,
        name: 'Cover footer',
      })
    );
  }

  async function getPaintStyles() {
    if (figma.getLocalPaintStylesAsync) return await figma.getLocalPaintStylesAsync();
    return figma.getLocalPaintStyles();
  }

  async function getTextStyles() {
    if (figma.getLocalTextStylesAsync) return await figma.getLocalTextStylesAsync();
    return figma.getLocalTextStyles();
  }

  async function paintStyle(name, color) {
    const existing = (await getPaintStyles()).find((style) => style.name === name);
    if (existing) {
      existing.paints = [solid(color)];
      return existing;
    }
    const style = figma.createPaintStyle();
    style.name = name;
    style.paints = [solid(color)];
    return style;
  }

  async function textStyle(name, opts) {
    const existing = (await getTextStyles()).find((style) => style.name === name);
    const style = existing || figma.createTextStyle();
    style.name = name;
    style.fontName = { family: FONT.family, style: fontStyle(opts.weight || 'regular') };
    style.fontSize = opts.size;
    style.lineHeight = { unit: 'PIXELS', value: opts.lineHeight || Math.round(opts.size * 1.4) };
    if (opts.letterSpacing) {
      style.letterSpacing = { unit: 'PERCENT', value: opts.letterSpacing };
    }
    return style;
  }

  async function createFoundations() {
    const page = await makePage('WT · 01 Foundations');
    const frame = makeFrame({
      w: 1440,
      h: 1260,
      fill: '#F5F8FB',
      name: 'Foundations',
    });
    frame.x = 0;
    frame.y = 0;

    makeText('Foundations', {
      size: 34,
      weight: 'extrabold',
      color: '#0F1F2E',
      x: 80,
      y: 54,
      name: 'Foundations title',
    });
    makeText('Color, type, spacing and accessibility tokens shared by every screen.', {
      size: 13,
      weight: 'regular',
      color: '#627D98',
      x: 80,
      y: 98,
      name: 'Foundations subtitle',
    });
    makeRect({ x: 80, y: 128, w: 1280, h: 1, fill: '#D9E2EC', name: 'Rule' });

    const colors = [
      ['Water', '#0288D1'],
      ['Water dark', '#01579B'],
      ['Safe', '#2E7D32'],
      ['Caution', '#B26A00'],
      ['Danger', '#C62828'],
      ['Ink', '#0F1F2E'],
      ['Muted', '#627D98'],
      ['Surface', '#F5F8FB'],
    ];
    makeText('Color', {
      size: 18,
      weight: 'bold',
      color: '#0F1F2E',
      x: 80,
      y: 164,
      name: 'Color section',
    });
    for (let index = 0; index < colors.length; index++) {
      const [label, color] = colors[index];
      const x = 80 + index * 152;
      const style = await paintStyle(`WaterTrack/${label}`, color);
      const swatch = makeRect({
        x,
        y: 202,
        w: 132,
        h: 88,
        radius: 16,
        fill: color,
        stroke: color === '#F5F8FB' ? '#D9E2EC' : color,
        name: `Color · ${label}`,
      });
      try {
        swatch.fillStyleId = style.id;
      } catch (error) {
        // Style assignment is optional.
      }
      frame.appendChild(swatch);
      frame.appendChild(
        makeText(label, {
          size: 11,
          weight: 'bold',
          color: '#0F1F2E',
          x,
          y: 302,
          name: `Color label · ${label}`,
        })
      );
      frame.appendChild(
        makeText(color.toUpperCase(), {
          size: 9,
          weight: 'regular',
          color: '#627D98',
          x,
          y: 320,
          name: `Color value · ${label}`,
        })
      );
    }

    makeText('Type scale', {
      size: 18,
      weight: 'bold',
      color: '#0F1F2E',
      x: 80,
      y: 386,
      name: 'Type section',
    });
    const typeSamples = [
      ['Display', 56, 'extrabold', 'Safer barangay.', 60],
      ['H1', 32, 'extrabold', 'Barangay overview', 38],
      ['H2', 22, 'bold', 'How is your water today?', 28],
      ['Body', 14, 'regular', 'One tap helps the whole purok. Report a problem in under a minute.', 21],
      ['Caption', 11, 'regular', 'Last test: 2 days ago · pH 7.2', 16],
      ['Label', 9, 'bold', 'WATER QUALITY THRESHOLDS', 12],
    ];
    for (let index = 0; index < typeSamples.length; index++) {
      const [label, size, weight, sample, lineHeight] = typeSamples[index];
      const y = 424 + index * 78;
      await textStyle(`WaterTrack/${label}`, { size, weight, lineHeight });
      frame.appendChild(
        makeText(label, {
          size: 10,
          weight: 'bold',
          color: '#627D98',
          x: 80,
          y,
          name: `Type label · ${label}`,
        })
      );
      const text = makeText(sample, {
        size,
        weight,
        color: '#0F1F2E',
        lineHeight,
        width: 760,
        x: 220,
        y: y - 6,
        name: `Type sample · ${label}`,
      });
      frame.appendChild(text);
      frame.appendChild(
        makeText(`${size}px / ${lineHeight}px`, {
          size: 9,
          weight: 'regular',
          color: '#829AB1',
          x: 1030,
          y: y + 8,
          name: `Type meta · ${label}`,
        })
      );
    }

    makeText('Spacing & radius', {
      size: 18,
      weight: 'bold',
      color: '#0F1F2E',
      x: 80,
      y: 918,
      name: 'Spacing section',
    });
    const spaces = [4, 8, 12, 16, 24, 32, 48];
    spaces.forEach((space, index) => {
      const x = 80 + index * 96;
      frame.appendChild(
        makeRect({
          x,
          y: 958,
          w: space,
          h: 48,
          radius: 3,
          fill: '#0288D1',
          name: `Space ${space}`,
        })
      );
      frame.appendChild(
        makeText(String(space), {
          size: 10,
          weight: 'bold',
          color: '#627D98',
          x,
          y: 1020,
          name: `Space label ${space}`,
        })
      );
    });
    const radii = [8, 12, 16, 24, 999];
    radii.forEach((radius, index) => {
      const x = 80 + index * 150;
      frame.appendChild(
        makeRect({
          x,
          y: 1062,
          w: 120,
          h: 72,
          radius,
          fill: '#FFFFFF',
          stroke: '#D9E2EC',
          name: `Radius ${radius}`,
        })
      );
      frame.appendChild(
        makeText(radius === 999 ? 'Pill' : `${radius}px`, {
          size: 10,
          weight: 'bold',
          color: '#627D98',
          x,
          y: 1148,
          name: `Radius label ${radius}`,
        })
      );
    });

    frame.appendChild(
      makeText('Accessibility', {
        size: 18,
        weight: 'bold',
        color: '#0F1F2E',
        x: 940,
        y: 918,
        name: 'Accessibility section',
      })
    );
    const a11y = [
      'Minimum tap target: 44 × 44 px',
      'Body text never below 11 px',
      'Status always has a text label, not color alone',
      'Focus ring uses water blue with 3:1 contrast',
      'Reduced-motion respects the OS setting',
      'English, Filipino and Bisaya copy lengths tested',
    ];
    a11y.forEach((item, index) => {
      frame.appendChild(
        makeText(`•  ${item}`, {
          size: 10.5,
          weight: 'regular',
          color: '#243B53',
          x: 940,
          y: 958 + index * 26,
          name: `Accessibility ${index + 1}`,
        })
      );
    });
    absorbPageIntoFrame(frame);
  }

  async function createComponents() {
    const page = await makePage('WT · 02 Components');
    const frame = makeFrame({
      w: 1440,
      h: 1020,
      fill: '#F5F8FB',
      name: 'Components',
    });
    frame.x = 0;
    frame.y = 0;

    makeText('Components', {
      size: 34,
      weight: 'extrabold',
      color: '#0F1F2E',
      x: 80,
      y: 54,
      name: 'Components title',
    });
    makeText('Native Figma components for the core controls. Use instances in new screens.', {
      size: 13,
      weight: 'regular',
      color: '#627D98',
      x: 80,
      y: 98,
      name: 'Components subtitle',
    });
    makeRect({ x: 80, y: 128, w: 1280, h: 1, fill: '#D9E2EC', name: 'Rule' });

    const label = (text, x, y) =>
      makeText(text, {
        size: 10,
        weight: 'bold',
        color: '#627D98',
        x,
        y,
        name: `Component group · ${text}`,
      });

    label('BUTTONS', 80, 166);
    const buttonSpecs = [
      ['Primary', '#0288D1', '#FFFFFF', null],
      ['Secondary', '#FFFFFF', '#0F1F2E', '#D9E2EC'],
      ['Danger', '#FFFFFF', '#C62828', '#EFB4B4'],
      ['Ghost', null, '#0F1F2E', '#D9E2EC'],
    ];
    for (let index = 0; index < buttonSpecs.length; index++) {
      const [name, fill, textColor, stroke] = buttonSpecs[index];
      const comp = figma.createComponent();
      comp.name = `Button/${name}`;
      comp.layoutMode = 'HORIZONTAL';
      comp.primaryAxisSizingMode = 'AUTO';
      comp.counterAxisSizingMode = 'AUTO';
      comp.primaryAxisAlignItems = 'CENTER';
      comp.counterAxisAlignItems = 'CENTER';
      comp.paddingLeft = 18;
      comp.paddingRight = 18;
      comp.paddingTop = 12;
      comp.paddingBottom = 12;
      comp.cornerRadius = 12;
      comp.fills = fill ? [solid(fill)] : [];
      if (stroke) {
        comp.strokes = [solid(stroke)];
        comp.strokeWeight = 1;
      }
      comp.x = 80 + index * 184;
      comp.y = 196;
      comp.appendChild(
        makeText(name === 'Primary' ? 'Primary action' : name, {
          size: 12,
          weight: 'bold',
          color: textColor,
          name: 'Button label',
        })
      );
      frame.appendChild(comp);
    }

    label('BADGES', 80, 296);
    const badgeSpecs = [
      ['Safe', '#EDF7ED', '#2E7D32', '#B7DFB9'],
      ['Caution', '#FFF7E6', '#B26A00', '#F2D29B'],
      ['Danger', '#FEF3F2', '#C62828', '#F4B8B2'],
      ['Info', '#E6F4FB', '#01579B', '#B9E2F5'],
      ['Neutral', '#EDF2F7', '#627D98', '#D9E2EC'],
    ];
    for (let index = 0; index < badgeSpecs.length; index++) {
      const [name, fill, textColor, stroke] = badgeSpecs[index];
      const comp = figma.createComponent();
      comp.name = `Badge/${name}`;
      comp.layoutMode = 'HORIZONTAL';
      comp.primaryAxisSizingMode = 'AUTO';
      comp.counterAxisSizingMode = 'AUTO';
      comp.primaryAxisAlignItems = 'CENTER';
      comp.counterAxisAlignItems = 'CENTER';
      comp.paddingLeft = 10;
      comp.paddingRight = 10;
      comp.paddingTop = 5;
      comp.paddingBottom = 5;
      comp.cornerRadius = 999;
      comp.fills = [solid(fill)];
      comp.strokes = [solid(stroke)];
      comp.strokeWeight = 1;
      comp.x = 80 + index * 124;
      comp.y = 326;
      comp.appendChild(
        makeText(name, { size: 9, weight: 'bold', color: textColor, name: 'Badge label' })
      );
      frame.appendChild(comp);
    }

    label('CHIPS', 80, 412);
    const chipSpecs = [
      ['Default', '#FFFFFF', '#627D98', '#D9E2EC'],
      ['Active', '#E6F4FB', '#01579B', '#9AD3EE'],
    ];
    for (let index = 0; index < chipSpecs.length; index++) {
      const [name, fill, textColor, stroke] = chipSpecs[index];
      const comp = figma.createComponent();
      comp.name = `Chip/${name}`;
      comp.layoutMode = 'HORIZONTAL';
      comp.primaryAxisSizingMode = 'AUTO';
      comp.counterAxisSizingMode = 'AUTO';
      comp.paddingLeft = 12;
      comp.paddingRight = 12;
      comp.paddingTop = 7;
      comp.paddingBottom = 7;
      comp.cornerRadius = 999;
      comp.fills = [solid(fill)];
      comp.strokes = [solid(stroke)];
      comp.strokeWeight = 1;
      comp.x = 80 + index * 116;
      comp.y = 442;
      comp.appendChild(
        makeText(name, { size: 9, weight: 'semibold', color: textColor, name: 'Chip label' })
      );
      frame.appendChild(comp);
    }

    label('INPUT', 80, 528);
    const input = figma.createComponent();
    input.name = 'Input/Default';
    input.layoutMode = 'VERTICAL';
    input.primaryAxisSizingMode = 'AUTO';
    input.counterAxisSizingMode = 'AUTO';
    input.itemSpacing = 6;
    input.fills = [];
    input.x = 80;
    input.y = 558;
    input.appendChild(
      makeText('MOBILE NUMBER', {
        size: 8,
        weight: 'bold',
        color: '#627D98',
        letterSpacing: 6,
        name: 'Input label',
      })
    );
    const inputBox = makeFrame({
      w: 280,
      h: 44,
      fill: '#FFFFFF',
      stroke: '#D9E2EC',
      radius: 10,
      name: 'Input field',
    });
    inputBox.layoutMode = 'HORIZONTAL';
    inputBox.primaryAxisSizingMode = 'FIXED';
    inputBox.counterAxisSizingMode = 'FIXED';
    inputBox.primaryAxisAlignItems = 'MIN';
    inputBox.counterAxisAlignItems = 'CENTER';
    inputBox.paddingLeft = 12;
    inputBox.paddingRight = 12;
    inputBox.appendChild(
      makeText('0917 000 0000', { size: 11, weight: 'regular', color: '#829AB1', name: 'Placeholder' })
    );
    input.appendChild(inputBox);
    frame.appendChild(input);

    label('CARD', 420, 528);
    const card = figma.createComponent();
    card.name = 'Card/Base';
    card.layoutMode = 'VERTICAL';
    card.primaryAxisSizingMode = 'AUTO';
    card.counterAxisSizingMode = 'FIXED';
    card.resize(320, 150);
    card.paddingLeft = 16;
    card.paddingRight = 16;
    card.paddingTop = 16;
    card.paddingBottom = 16;
    card.itemSpacing = 8;
    card.cornerRadius = 16;
    card.fills = [solid('#FFFFFF')];
    card.strokes = [solid('#D9E2EC')];
    card.strokeWeight = 1;
    card.x = 420;
    card.y = 558;
    card.appendChild(
      makeText('Mabini Deep Well', { size: 14, weight: 'bold', color: '#0F1F2E', name: 'Card title' })
    );
    card.appendChild(
      makeText('Deep well · Purok 1 · Last test 2 days ago', {
        size: 10,
        weight: 'regular',
        color: '#627D98',
        name: 'Card meta',
      })
    );
    card.appendChild(
      makeText('pH 7.2 · Turbidity 1.2 NTU · Chlorine 0.5 mg/L', {
        size: 10,
        weight: 'medium',
        color: '#243B53',
        name: 'Card body',
      })
    );
    frame.appendChild(card);

    label('NAV ITEM', 80, 680);
    const navSpecs = [
      ['Default', '#FFFFFF', '#627D98'],
      ['Active', '#E6F4FB', '#01579B'],
    ];
    for (let index = 0; index < navSpecs.length; index++) {
      const [name, fill, color] = navSpecs[index];
      const comp = figma.createComponent();
      comp.name = `NavItem/${name}`;
      comp.layoutMode = 'HORIZONTAL';
      comp.primaryAxisSizingMode = 'AUTO';
      comp.counterAxisSizingMode = 'AUTO';
      comp.counterAxisAlignItems = 'CENTER';
      comp.paddingLeft = 12;
      comp.paddingRight = 18;
      comp.paddingTop = 10;
      comp.paddingBottom = 10;
      comp.itemSpacing = 10;
      comp.cornerRadius = 9;
      comp.fills = [solid(fill)];
      comp.x = 80;
      comp.y = 710 + index * 52;
      comp.appendChild(
        makeEllipse({ w: 16, h: 16, fill: color, name: 'Nav icon placeholder' })
      );
      comp.appendChild(
        makeText(name === 'Active' ? 'Overview' : 'Incidents', {
          size: 11,
          weight: name === 'Active' ? 'bold' : 'semibold',
          color,
          name: 'Nav label',
        })
      );
      frame.appendChild(comp);
    }

    label('STAT CARD', 420, 680);
    const stat = figma.createComponent();
    stat.name = 'Stat/Default';
    stat.layoutMode = 'VERTICAL';
    stat.primaryAxisSizingMode = 'AUTO';
    stat.counterAxisSizingMode = 'FIXED';
    stat.resize(240, 100);
    stat.paddingLeft = 14;
    stat.paddingRight = 14;
    stat.paddingTop = 14;
    stat.paddingBottom = 14;
    stat.itemSpacing = 4;
    stat.cornerRadius = 14;
    stat.fills = [solid('#FFFFFF')];
    stat.strokes = [solid('#D9E2EC')];
    stat.strokeWeight = 1;
    stat.x = 420;
    stat.y = 710;
    stat.appendChild(
      makeText('OPEN INCIDENTS', {
        size: 8,
        weight: 'bold',
        color: '#627D98',
        letterSpacing: 6,
        name: 'Stat label',
      })
    );
    stat.appendChild(
      makeText('12', { size: 28, weight: 'extrabold', color: '#0F1F2E', name: 'Stat value' })
    );
    stat.appendChild(
      makeText('3 critical · 4 overdue', { size: 9, weight: 'regular', color: '#627D98', name: 'Stat note' })
    );
    frame.appendChild(stat);

    label('TOGGLE', 720, 680);
    const toggle = figma.createComponent();
    toggle.name = 'Toggle/On';
    toggle.layoutMode = 'HORIZONTAL';
    toggle.primaryAxisSizingMode = 'AUTO';
    toggle.counterAxisSizingMode = 'AUTO';
    toggle.counterAxisAlignItems = 'CENTER';
    toggle.itemSpacing = 12;
    toggle.fills = [];
    toggle.x = 720;
    toggle.y = 710;
    toggle.appendChild(
      makeText('Emergency mode', { size: 11, weight: 'semibold', color: '#0F1F2E', name: 'Toggle label' })
    );
    const track = makeFrame({
      w: 40,
      h: 22,
      fill: '#0288D1',
      radius: 999,
      name: 'Toggle track',
    });
    track.appendChild(
      makeEllipse({ x: 21, y: 3, w: 16, h: 16, fill: '#FFFFFF', name: 'Toggle knob' })
    );
    toggle.appendChild(track);
    frame.appendChild(toggle);
    absorbPageIntoFrame(frame);
  }

  async function createAllScreensPage() {
    const page = await makePage('WT · 03 All screens');
    const board = makeFrame({
      w: BOARD_W,
      h: 100,
      fill: '#F5F8FB',
      name: 'All screens · organized board',
    });
    board.x = 0;
    board.y = 0;

    boardText(board, 'All screens', {
      size: 34,
      weight: 'extrabold',
      color: '#0F1F2E',
      x: BOARD_MARGIN,
      y: 54,
      name: 'All screens title',
    });
    boardText(board, '41 frames organized by role. Mobile 390 × 844, desktop 1440 × 900.', {
      size: 13,
      weight: 'regular',
      color: '#627D98',
      x: BOARD_MARGIN,
      y: 98,
      width: 1800,
      lineHeight: 20,
      name: 'All screens subtitle',
    });
    boardRect(board, {
      x: BOARD_MARGIN,
      y: 128,
      w: BOARD_CONTENT_W,
      h: 1,
      fill: '#D9E2EC',
      name: 'All screens rule',
    });
    boardRect(board, {
      x: BOARD_W - BOARD_MARGIN - 160,
      y: 50,
      w: 160,
      h: 30,
      radius: 15,
      fill: '#E6F4FB',
      stroke: '#B9E2F5',
      name: 'All screens count badge',
    });
    boardText(board, '41 frames', {
      size: 10,
      weight: 'bold',
      color: '#01579B',
      x: BOARD_W - BOARD_MARGIN - 160,
      y: 59,
      width: 160,
      align: 'CENTER',
      name: 'All screens count',
    });

    const byRole = (role) => WT.screens.filter((screen) => screen.role === role);
    let cursorY = 180;
    cursorY = layoutMobileSection(
      board,
      {
        label: '01 · PUBLIC & AUTH',
        title: 'Public & authentication',
        subtitle: 'Onboarding, sign-in, OTP and account approval.',
        count: '5 frames',
        screens: byRole('public'),
        startIndex: 1,
      },
      cursorY
    );
    cursorY = layoutMobileSection(
      board,
      {
        label: '02 · RESIDENT',
        title: 'Resident app',
        subtitle: 'Daily water pulse, reports, sources, stations, sanitation and health.',
        count: '16 frames',
        screens: byRole('resident'),
        startIndex: 6,
      },
      cursorY
    );
    cursorY = layoutMobileSection(
      board,
      {
        label: '03 · BHW / INSPECTOR',
        title: 'BHW / Inspector field app',
        subtitle: 'Tasks, QR scanning, source tests, inspections and surveys.',
        count: '7 frames',
        screens: byRole('bhw'),
        startIndex: 22,
      },
      cursorY
    );
    cursorY = layoutDesktopSection(
      board,
      {
        label: '04 · BARANGAY ADMIN',
        title: 'Barangay admin console',
        subtitle: 'Desktop command center, analytics, registries and settings.',
        count: '11 frames',
        screens: byRole('admin'),
        startIndex: 29,
      },
      cursorY
    );
    cursorY = layoutSharedSection(
      board,
      {
        label: '05 · SHARED',
        title: 'Shared system screens',
        subtitle: 'Offline queue and the admin notification center. Used across roles.',
        count: '2 frames',
        screens: byRole('shared'),
        startIndex: 40,
      },
      cursorY
    );

    board.resize(BOARD_W, cursorY);
    return page;
  }

  async function createIndex() {
    const page = await makePage('WT · 04 Screen index');
    const frame = makeFrame({
      w: 1440,
      h: 1560,
      fill: '#F5F8FB',
      name: 'Screen index',
    });
    frame.x = 0;
    frame.y = 0;

    makeText('Screen index', {
      size: 34,
      weight: 'extrabold',
      color: '#0F1F2E',
      x: 80,
      y: 54,
      name: 'Index title',
    });
    makeText('All 41 frames, their IDs, devices and where to find them in the file.', {
      size: 13,
      weight: 'regular',
      color: '#627D98',
      x: 80,
      y: 98,
      name: 'Index subtitle',
    });
    makeRect({ x: 80, y: 128, w: 1280, h: 1, fill: '#D9E2EC', name: 'Rule' });

    const orderedScreens = [];
    ['public', 'resident', 'bhw', 'admin', 'shared'].forEach((role) => {
      WT.screens.filter((screen) => screen.role === role).forEach((screen) => orderedScreens.push(screen));
    });
    const groups = [
      ['Public & authentication', 'WT · 03 All screens', ['public']],
      ['Resident app', 'WT · 03 All screens', ['resident']],
      ['BHW / Inspector', 'WT · 03 All screens', ['bhw']],
      ['Barangay Admin', 'WT · 03 All screens', ['admin']],
      ['Shared', 'WT · 03 All screens', ['shared']],
    ];
    const left = groups.slice(0, 2);
    const right = groups.slice(2);
    const drawGroup = (group, x, y) => {
      const [title, pageName, roles] = group;
      makeText(title, {
        size: 17,
        weight: 'bold',
        color: '#0F1F2E',
        x,
        y,
        name: `Index group · ${title}`,
      });
      makeText(pageName, {
        size: 9,
        weight: 'semibold',
        color: '#0288D1',
        x,
        y: y + 24,
        name: `Index page · ${title}`,
      });
      const screens = WT.screens.filter((screen) => roles.indexOf(screen.role) !== -1);
      const lines = screens
        .map((screen) => {
          const globalIndex = orderedScreens.indexOf(screen) + 1;
          return `${String(globalIndex).padStart(2, '0')}  ${screen.title}  ·  ${screen.id}  ·  ${
            screen.device === 'mobile' ? '390 × 844' : '1440 × 900'
          }`;
        })
        .join('\n');
      makeText(lines, {
        size: 10.5,
        weight: 'regular',
        color: '#243B53',
        lineHeight: 19,
        width: 560,
        x,
        y: y + 54,
        name: `Index list · ${title}`,
      });
      return 54 + screens.length * 19 + 44;
    };

    let leftY = 168;
    left.forEach((group) => {
      leftY += drawGroup(group, 80, leftY);
    });
    let rightY = 168;
    right.forEach((group) => {
      rightY += drawGroup(group, 740, rightY);
    });

    const flowsY = 880;
    makeText('Key flows', {
      size: 17,
      weight: 'bold',
      color: '#0F1F2E',
      x: 80,
      y: flowsY,
      name: 'Flows title',
    });
    const flows = [
      [
        'Resident report',
        'Home → Report a problem → Category + urgency → Photo + location → Submit → My reports → Detail timeline.',
      ],
      [
        'BHW source test',
        'BHW dashboard → Scan QR → Source profile → Log source test → Computed status → Save (offline queue) → Sync.',
      ],
      [
        'Admin triage',
        'Overview → Priority incident → Verify + assign → Resident contact → Public remark → Resolve → Export.',
      ],
    ];
    flows.forEach(([title, body], index) => {
      const x = 80 + index * 420;
      const card = makeFrame({
        w: 396,
        h: 172,
        fill: '#FFFFFF',
        stroke: '#D9E2EC',
        radius: 16,
        name: `Flow · ${title}`,
      });
      card.x = x;
      card.y = flowsY + 34;
      card.appendChild(
        makeText(title, {
          size: 13,
          weight: 'bold',
          color: '#0F1F2E',
          x: 16,
          y: 16,
          name: 'Flow title',
        })
      );
      card.appendChild(
        makeText(body, {
          size: 9.5,
          weight: 'regular',
          color: '#627D98',
          lineHeight: 15,
          width: 364,
          x: 16,
          y: 44,
          name: 'Flow body',
        })
      );
      frame.appendChild(card);
    });

    makeText('Figma structure', {
      size: 17,
      weight: 'bold',
      color: '#0F1F2E',
      x: 80,
      y: 1140,
      name: 'Structure title',
    });
    makeText(
      '00 Cover  ·  01 Foundations  ·  02 Components  ·  03 All screens  ·  04 Screen index',
      {
        size: 11,
        weight: 'regular',
        color: '#243B53',
        lineHeight: 20,
        width: 1240,
        x: 80,
        y: 1176,
        name: 'Structure list',
      }
    );
    makeText(
      'Tip: use the Assets panel for the native components. Every screen frame is named with its screen ID (for example, resident-report or admin-dashboard) and sits in its role section on the All screens page.',
      {
        size: 10,
        weight: 'regular',
        color: '#627D98',
        lineHeight: 18,
        width: 1240,
        x: 80,
        y: 1230,
        name: 'Structure tip',
      }
    );
    absorbPageIntoFrame(frame);
  }

  async function main() {
    const initialPage = figma.currentPage;
    const canRemoveInitialPage =
      initialPage &&
      initialPage.name === 'Page 1' &&
      initialPage.children &&
      initialPage.children.length === 0;
    await loadFonts();
    await removeExistingPages();
    await createCover();
    await createFoundations();
    await createComponents();
    await createAllScreensPage();
    await createIndex();
    if (scratchPage) {
      try {
        scratchPage.remove();
      } catch (error) {
        // Ignore a scratch page that cannot be removed.
      }
    }
    if (canRemoveInitialPage) {
      try {
        initialPage.remove();
      } catch (error) {
        // Keep the default page if Figma will not remove it.
      }
    }

    const allScreens = figma.root.children.find((page) => page.name === 'WT · 03 All screens');
    const cover = figma.root.children.find((page) => page.name === 'WT · 00 Cover');
    if (allScreens) await figma.setCurrentPageAsync(allScreens);
    else if (cover) await figma.setCurrentPageAsync(cover);
    figma.notify(`WaterTrack design generated: ${WT.screens.length} editable frames · 5 pages · all screens on one organized board.`, {
      timeout: 8000,
    });
    figma.closePlugin();
  }

  main().catch((error) => {
    console.error(error);
    figma.notify(`WaterTrack generation failed: ${error.message}`, { error: true, timeout: 10000 });
    figma.closePlugin();
  });
})();
