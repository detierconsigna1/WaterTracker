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
