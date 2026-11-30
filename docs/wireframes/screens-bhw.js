/* ==========================================================================
   BHW / Inspector screens
   ========================================================================== */

(function () {
const {
  mobileShell, button, field, chip, badge, ico, stat, statGrid, listRow, mapBox,
  chartBars, checklist, timeline, progress, incidentCard, infoNote, warnNote,
  dangerNote, segmented, tabs, photoGrid, scoreRing, empty, quickAction,
} = WT;

WT.screens.push(
  {
    id: 'bhw-dashboard',
    role: 'bhw',
    title: 'BHW dashboard',
    purpose: 'Today’s field work at a glance: due tests, assigned tickets, inspections and surveys.',
    primary: 'Start the next field task',
    states: 'offline; no tasks; pending sync; new assignment',
    device: 'mobile',
    body: () => mobileShell({
      title: 'BHW dashboard',
      active: 'home',
      role: 'bhw',
      initials: 'AR',
      body: `
        <div class="row between">
          <div><div class="h1">Good morning, Ana</div><div class="tiny muted">Purok 1 – Mabini · Wednesday</div></div>
          ${badge('P1', 'info')}
        </div>
        <div class="row between">
          <span class="chip is-active">${ico('wifiOff')} Offline · 2 queued</span>
          <span class="micro muted">Last sync 9:12 AM</span>
        </div>
        <div class="card">
          <div class="row between"><div class="card-title">Today’s field tasks</div>${badge('3 due', 'caution')}</div>
          <div class="list mt6">
            ${listRow('droplet', 'Test Mabini Deep Well', 'Source test · due today', badge('Due', 'caution'))}
            ${listRow('alert', 'Verify leaking pipe report', 'WT-2026-000123 · high', badge('Assigned', 'info'))}
            ${listRow('station', 'Inspect AquaRefill Purok 1', 'Station inspection · due in 2 days', badge('Soon', ''))}
          </div>
        </div>
        <div class="grid2">
          ${stat('Open tickets', '4', '2 high priority')}
          ${stat('Sources to test', '2', 'Purok 1 and 3')}
          ${stat('Surveys due', '5', 'this week')}
          ${stat('Unsafe sources', '1', 'Purok 3 well')}
        </div>
        <div class="section-title">Quick actions</div>
        <div class="grid2">
          ${quickAction('qr', 'Scan source QR', 'Open a profile fast')}
          ${quickAction('droplet', 'Log a test', 'pH, turbidity, chlorine')}
          ${quickAction('station', 'Inspect station', 'Compliance checklist')}
          ${quickAction('water', 'Sanitation survey', 'Household visit')}
        </div>
        ${infoNote('Offline work is saved on this phone and syncs when you reconnect. The admin sees the same timeline.')}
      `,
    }),
  },
  {
    id: 'bhw-tasks',
    role: 'bhw',
    title: 'Tasks & incidents',
    purpose: 'Work the assigned queue, claim unassigned tickets and open the ticket timeline.',
    primary: 'Open a ticket',
    states: 'assigned; unassigned; overdue; offline; empty',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Tasks',
      active: 'tasks',
      role: 'bhw',
      initials: 'AR',
      body: `
        ${tabs([{ label: 'Assigned', count: 4 }, { label: 'Unassigned', count: 2 }, { label: 'All', count: 12 }], 0)}
        <div class="search-row">${ico('search')} Search ticket or purok</div>
        <div class="pill-row">${chip('All', true)}${chip('High')}${chip('Overdue')}${chip('Purok 1')}</div>
        ${incidentCard('Leaking pipe near purok hall', 'Purok 1 · High · Due in 2h', 'In progress', 'info')}
        ${incidentCard('Cloudy water since yesterday', 'Purok 1 · Medium · Due today', 'Assigned', 'info')}
        ${incidentCard('Overflowing septic tank', 'Purok 2 · Critical · Overdue 4h', 'Overdue', 'danger')}
        ${incidentCard('Blocked drainage on Mabini St.', 'Purok 1 · Low · Due tomorrow', 'Assigned', '')}
        ${button('Claim an unassigned ticket', 'block', { icon: 'plus' })}
        ${warnNote('2 tasks are overdue. Open the ticket and add a remark if you cannot finish today.')}
      `,
    }),
  },
  {
    id: 'bhw-scan',
    role: 'bhw',
    title: 'Scan source QR',
    purpose: 'Open a water source profile instantly from the QR sticker at the source.',
    primary: 'Scan QR code',
    states: 'camera permission; no camera; invalid QR; manual code',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Scan source QR',
      active: 'scan',
      role: 'bhw',
      initials: 'AR',
      back: true,
      body: `
        <div class="camera">
          <span class="frame-corner tl"></span><span class="frame-corner tr"></span>
          <span class="frame-corner bl"></span><span class="frame-corner br"></span>
          <span class="scan-line"></span>
          <span class="camera-hint">Point the camera at the source sticker</span>
        </div>
        <div class="h2">Scan the QR sticker</div>
        <div class="tiny muted">The sticker is usually on the well cover, tap stand or station counter.</div>
        <div class="grid2">${button('Turn on torch', 'block', { icon: 'star' })}${button('Enter code', 'block', { icon: 'edit' })}</div>
        <div class="card">
          <div class="card-title">Recent scans</div>
          <div class="list mt6">
            ${listRow('droplet', 'Mabini Deep Well', 'Purok 1 · 2h ago', badge('Open', 'info'))}
            ${listRow('droplet', 'Purok 3 Shallow Well', 'Purok 3 · Yesterday', badge('Unsafe', 'danger'))}
          </div>
        </div>
        ${infoNote('If the QR is damaged, enter the short code printed under it (e.g. WT-P1-004).')}
      `,
    }),
  },
  {
    id: 'bhw-source-test',
    role: 'bhw',
    title: 'Log a source test',
    purpose: 'Record field measurements and auto-compute the source status against barangay thresholds.',
    primary: 'Save test',
    states: 'validation; auto status; offline queued; photo optional',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Log source test',
      active: 'scan',
      role: 'bhw',
      initials: 'AR',
      back: true,
      body: `
        <div class="row between"><div><div class="h2">Mabini Deep Well</div><div class="micro muted">Purok 1 · Last test 2 days ago</div></div>${badge('Safe', 'safe')}</div>
        <div class="grid2">
          ${field('pH', '7.2')}
          ${field('Turbidity (NTU)', '1.2')}
          ${field('Chlorine (mg/L)', '0.5')}
          ${field('H₂S test', 'Pass', { select: true })}
          ${field('Bacteria', 'Negative', { select: true })}
          ${field('Test date', 'Today, 9:40 AM', { select: true })}
        </div>
        <div class="card safe">
          <div class="row between"><div><div class="card-title">Computed status</div><div class="micro muted">pH 7.2 · turbidity 1.2 · chlorine 0.5</div></div>${badge('Safe', 'safe')}</div>
          <div class="micro muted mt4">All parameters are inside the barangay thresholds.</div>
        </div>
        ${field('Field note', 'e.g. Clear, no smell. Tap stand clean.', { area: true })}
        ${photoGrid(1)}
        ${button('Save test', 'primary block')}
        ${infoNote('Offline? The test is saved locally and queued. The source status updates on this phone immediately.')}
      `,
    }),
  },
  {
    id: 'bhw-station-inspect',
    role: 'bhw',
    title: 'Inspect a refilling station',
    purpose: 'Score a station against the barangay checklist and capture evidence.',
    primary: 'Submit inspection',
    states: 'pass/fail/NA; score preview; notes; offline',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Station inspection',
      active: 'scan',
      role: 'bhw',
      initials: 'AR',
      back: true,
      body: `
        <div class="row between"><div><div class="h2">AquaRefill Purok 1</div><div class="micro muted">Mabini St. · Last inspected 8 days ago</div></div>${badge('Compliant', 'safe')}</div>
        <div class="card">
          <div class="card-title">Checklist</div>
          <div class="checklist mt6">
            ${checklist([
              ['Water treatment records', 'Updated daily', 'pass'],
              ['Container sanitation', 'Rinsed and covered', 'pass'],
              ['Staff hygiene', 'Handwashing available', 'pass'],
              ['Source and storage', 'Covered, no leaks', 'pass'],
              ['Signage and price list', 'Posted and readable', 'fail'],
            ])}
          </div>
        </div>
        <div class="card safe">
          <div class="row between"><div><div class="card-title">Score preview</div><div class="micro muted">4 of 5 passed</div></div><div class="stat-value">80</div></div>
          ${progress(80, 'safe')}
          <div class="micro muted mt4">80 = Compliant. Add a note for the failed signage item.</div>
        </div>
        ${field('Inspector note', 'e.g. Price list is faded; ask owner to reprint.', { area: true })}
        ${photoGrid(1)}
        ${button('Submit inspection', 'primary block')}
      `,
    }),
  },
  {
    id: 'bhw-survey',
    role: 'bhw',
    title: 'Sanitation survey',
    purpose: 'Capture household sanitation data, score it and schedule follow-up.',
    primary: 'Save survey',
    states: 'new survey; edit existing; offline; score preview',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Sanitation survey',
      active: 'tasks',
      role: 'bhw',
      initials: 'AR',
      back: true,
      body: `
        <div class="row between"><div><div class="h2">HH-P1-014 · Dela Cruz</div><div class="micro muted">Purok 1 – Mabini · 4 members</div></div>${badge('Due', 'caution')}</div>
        <div class="grid2">
          ${field('Toilet type', 'Water-sealed', { select: true })}
          ${field('Water source', 'Mabini Deep Well', { select: true })}
          ${field('Handwashing', 'Soap + water', { select: true })}
          ${field('Waste disposal', 'Segregated', { select: true })}
        </div>
        <div class="card">
          <div class="card-title">Household checklist</div>
          <div class="checklist mt6">
            ${checklist([
              ['Toilet with water seal', 'Functional and clean', 'pass'],
              ['Handwashing station', 'Soap and water available', 'pass'],
              ['Covered water storage', 'No mosquitoes or dust', 'pass'],
              ['Proper waste segregation', 'Segregated bins', 'fail'],
            ])}
          </div>
        </div>
        <div class="card safe">
          <div class="row between"><div><div class="card-title">Score preview</div><div class="micro muted">3 of 4 passed</div></div><div class="stat-value">75</div></div>
          ${progress(75, 'safe')}
          <div class="micro muted mt4">Follow-up: waste segregation. Desludging due March 2027.</div>
        </div>
        ${field('Survey note', 'e.g. Advise covered bin and weekly collection.', { area: true })}
        ${button('Save survey', 'primary block')}
      `,
    }),
  },
  {
    id: 'bhw-health',
    role: 'bhw',
    title: 'Health watch',
    purpose: 'Log anonymised illness counts and see the purok water–health risk trend.',
    primary: 'Log weekly cases',
    states: 'no data; elevated risk; privacy notice; filter by purok',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Health watch',
      active: 'home',
      role: 'bhw',
      initials: 'AR',
      back: true,
      body: `
        <div class="row between"><div><div class="h1">Purok 1 health watch</div><div class="tiny muted">Anonymised weekly counts · no names</div></div>${badge('Moderate', 'caution')}</div>
        <div class="pill-row">${chip('Purok 1', true)}${chip('Purok 2')}${chip('Purok 3')}</div>
        <div class="card caution">
          <div class="row between"><div><div class="card-title">Risk score</div><div class="micro muted">4-week cases + complaints + unsafe tests</div></div><div class="stat-value">62</div></div>
          ${progress(62, 'caution')}
          <div class="micro muted mt4">3 households reported cloudy water · 1 unsafe source test.</div>
        </div>
        <div class="card">
          <div class="row between"><div class="card-title">Illness cases · 4 weeks</div>${badge('12 cases', 'info')}</div>
          ${chartBars([2, 4, 3, 6, 4, 7, 5, 6], ['', '', '', '', '', '', '', 'caution'])}
          <div class="row between mt4"><span class="micro muted">Diarrhoea · vomiting · fever</span><span class="link micro">Details →</span></div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Age band</th><th>Cases</th><th>Trend</th></tr></thead>
            <tbody>
              <tr><td>0–4</td><td>3</td><td>${badge('Up', 'caution')}</td></tr>
              <tr><td>5–17</td><td>4</td><td>${badge('Flat', '')}</td></tr>
              <tr><td>18+</td><td>5</td><td>${badge('Down', 'safe')}</td></tr>
            </tbody>
          </table>
        </div>
        ${button('Log weekly cases', 'primary block', { icon: 'plus' })}
        ${infoNote('Record counts only. Never enter a name, address or household code on this form.')}
      `,
    }),
  }
);
})();
