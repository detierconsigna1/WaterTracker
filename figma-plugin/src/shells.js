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
