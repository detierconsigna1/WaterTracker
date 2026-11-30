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
