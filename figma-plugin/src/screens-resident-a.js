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
