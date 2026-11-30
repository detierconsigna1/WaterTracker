/* ==========================================================================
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
