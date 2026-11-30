/* ==========================================================================
   Shared system screens
   ========================================================================== */

(function () {
const {
  mobileShell, desktopShell, button, field, chip, badge, ico, listRow,
  stat, infoNote, warnNote, smsCard, empty, tabs,
} = WT;

WT.screens.push(
  {
    id: 'shared-sync',
    role: 'shared',
    title: 'Offline & sync',
    purpose: 'Show connection state, queued writes, last sync and what happens on reconnect.',
    primary: 'Sync now',
    states: 'online; offline; syncing; failed item; empty queue',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Offline & sync',
      active: 'profile',
      initials: 'JD',
      back: true,
      body: `
        <div class="card ${'safe'}">
          <div class="row between"><div><div class="card-title">You are online</div><div class="micro muted">Changes sync automatically when connected.</div></div>${badge('Online', 'safe')}</div>
          <div class="row between mt8"><span class="tiny"><b>2</b> items waiting</span><span class="link micro">Sync now →</span></div>
          ${WT.progress(35, 'caution')}
          <div class="micro muted mt4">Last sync: today, 9:12 AM</div>
        </div>
        <div class="grid2">
          ${stat('Pending', '2', '1 report + 1 update')}
          ${stat('Last sync', '9:12 AM', '3 minutes ago')}
        </div>
        <div class="section-title">Queue</div>
        <div class="card">
          <div class="list">
            ${listRow('plus', 'Incident report', 'Leaking pipe · saved 9:04 AM', badge('Pending', 'caution'))}
            ${listRow('edit', 'Incident update', 'Added a photo · saved 9:08 AM', badge('Pending', 'caution'))}
          </div>
        </div>
        <div class="section-title">Recent activity</div>
        <div class="card">
          <div class="list">
            ${listRow('check', 'Water pulse synced', 'Today, 8:10 AM', badge('Done', 'safe'))}
            ${listRow('check', 'Sanitation survey synced', 'Yesterday, 4:22 PM', badge('Done', 'safe'))}
          </div>
        </div>
        ${button('Sync now', 'primary block', { icon: 'sync' })}
        ${smsCard('No connection at all? Text the barangay hotline instead.')}
        ${infoNote('Demo mode stores the queue in this browser. Reset demo data clears pending items.')}
      `,
    }),
  },
  {
    id: 'admin-notifications',
    role: 'shared',
    title: 'Notification center · admin',
    purpose: 'Admin view of advisories, ticket updates, outage alerts and system notices.',
    primary: 'Open an action or mark read',
    states: 'unread; all read; filter empty; new notification',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Notifications',
      title: 'Notifications',
      actions: `${button('Mark all read', 'small', { icon: 'check' })}`,
      body: `
        <div class="toolbar">
          <div class="pill-row">${chip('All', true)}${chip('Unread')}${chip('Incident')}${chip('Advisory')}${chip('Outage')}${chip('System')}</div>
          <span class="grow"></span>
          ${badge('4 unread', 'info')}
        </div>
        <div class="desktop-grid wide">
          <div class="card">
            <div class="section-title">Today</div>
            <div class="list mt6">
              ${listRow('alert', 'New critical report: overflowing septic tank', 'Purok 2 · 12 min ago', '<span class="badge danger">New</span>')}
              ${listRow('droplet', 'Auto-detected pulse alert in Purok 2', '3 households reported cloudy water · 1h ago', '<span class="badge info">New</span>')}
              ${listRow('cloud', 'Outage ETA updated to 4:00 PM', 'Purok 1, 2, 3 · 2h ago', '<span class="badge info">New</span>')}
              ${listRow('bell', 'Advisory published: boil water', 'Purok 1 and 2 · 3h ago', '<span class="badge info">New</span>')}
            </div>
            <div class="section-title mt10">Earlier</div>
            <div class="list mt6">
              ${listRow('check', 'Mabini Deep Well passed retesting', 'Source update · Yesterday', badge('Read', ''))}
              ${listRow('user', 'Liza Mercado requested BHW access', 'Purok 2 · 2 days ago', badge('Read', ''))}
            </div>
          </div>
          <div class="stack">
            <div class="card">
              <div class="card-title">Unread by type</div>
              <div class="list mt6">
                ${listRow('alert', 'Incident updates', '2 unread', badge('2', 'info'))}
                ${listRow('bell', 'Advisories', '1 unread', badge('1', 'info'))}
                ${listRow('cloud', 'Outages', '1 unread', badge('1', 'info'))}
              </div>
            </div>
            <div class="card soft">
              <div class="card-title">Notification rules</div>
              <div class="tiny muted mt4">Admins receive critical incidents, auto-detected pulse alerts, new staff requests and system notices. Residents receive only public advisories and their own ticket updates.</div>
            </div>
            <div class="card">
              <div class="card-title">Delivery status</div>
              <div class="row between mt6"><span class="tiny">In-app</span>${badge('On', 'safe')}</div>
              <div class="row between mt4"><span class="tiny">Web push</span>${badge('Not configured', '')}</div>
              <div class="row between mt4"><span class="tiny">SMS fallback</span>${badge('On', 'safe')}</div>
            </div>
          </div>
        </div>
      `,
    }),
  }
);
})();
