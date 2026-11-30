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
