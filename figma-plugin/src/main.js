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
