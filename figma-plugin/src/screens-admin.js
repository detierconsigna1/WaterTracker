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
