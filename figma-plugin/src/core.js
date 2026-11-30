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
