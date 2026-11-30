/* ==========================================================================
   Resident screens · part A
   ========================================================================== */

(function () {
const {
  mobileShell, button, field, chip, badge, ico, stat, statGrid, listRow,
  mapBox, chartBars, pulseOption, quickAction, sourceCard, incidentCard,
  infoNote, warnNote, dangerNote, smsCard, photoGrid, stepper, timeline,
  progress, empty,
} = WT;

WT.screens.push(
  {
    id: 'resident-home',
    role: 'resident',
    title: 'Home',
    purpose: 'Daily command centre: pulse, emergency advisory, quick actions and personal reports.',
    primary: 'Submit today’s water pulse',
    states: 'new user; emergency mode; offline chip; no reports yet',
    device: 'mobile',
    body: () => mobileShell({
      title: 'WaterTrack',
      active: 'home',
      body: `
        <div class="row between">
          <div><div class="h1">Good morning, Juan</div><div class="tiny muted">Purok 1 – Mabini · Wednesday</div></div>
          ${badge('P1', 'info')}
        </div>
        <div class="emergency">
          <div class="row between"><span class="badge danger">Emergency</span><span class="micro muted">2h ago</span></div>
          <div class="strong" style="font-size:10px">Flood advisory: store safe water now</div>
          <div class="micro muted">Heavy rain is expected tonight. Fill clean containers and move them above flood level.</div>
          <span class="link micro">Read advisory →</span>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">How is your water today?</div><div class="card-sub">One tap helps the whole purok.</div></div>${ico('droplet')}</div>
          <div class="pulse-grid mt8">
            ${pulseOption('check', 'Clear', 'Looks normal', true)}
            ${pulseOption('cloud', 'Cloudy', 'Suspended particles')}
            ${pulseOption('water', 'Bad taste / smell', 'Chlorine or earthy')}
            ${pulseOption('alert', 'No supply', 'Tap is dry')}
          </div>
          <div class="tiny muted mt6">Last pulse: 8:10 AM · 12 households reported today</div>
        </div>
        <div class="section-title">Quick actions</div>
        <div class="grid2">
          ${quickAction('plus', 'Report a problem', 'Leak, no water, dirty water')}
          ${quickAction('map', 'Open purok map', 'Sources, stations, pins')}
          ${quickAction('droplet', 'Water sources', 'See latest test results')}
          ${quickAction('cloud', 'Outage board', 'Check ETA and updates')}
        </div>
        <div class="section-title">Today in your purok</div>
        <div class="card soft">
          <div class="row between">
            <div><div class="micro muted">Safe sources</div><div class="tiny strong">3 of 4</div></div>
            <div><div class="micro muted">Open reports</div><div class="tiny strong">2</div></div>
            <span class="link micro">Details →</span>
          </div>
        </div>
        <div class="card">
          <div class="row between"><div class="card-title">Your recent reports</div><span class="link micro">View all</span></div>
          <div class="list mt6">
            ${listRow('droplet', 'Leaking pipe near purok hall', 'WT-2026-000123 · In progress', badge('Assigned', 'info'))}
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'resident-pulse',
    role: 'resident',
    title: 'Water pulse / rate water',
    purpose: 'One-tap daily water quality signal with optional note and purok context.',
    primary: 'Submit pulse',
    states: 'already rated today; offline; validation; success toast',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Water pulse',
      active: 'pulse',
      back: true,
      body: `
        <div class="h1">How is your water today?</div>
        <p class="muted" style="font-size:10px;margin:0">Choose the closest match. You can add a note and a photo next.</p>
        <div class="pulse-grid">
          ${pulseOption('check', 'Clear', 'No colour, no smell', true)}
          ${pulseOption('cloud', 'Cloudy', 'Milky or brown')}
          ${pulseOption('water', 'Bad taste / smell', 'Chlorine, earthy or metallic')}
          ${pulseOption('alert', 'No supply', 'No water from the tap')}
        </div>
        ${field('Add a note (optional)', 'e.g. Cloudy since this morning', { area: true })}
        <div class="card soft">
          <div class="row between"><div class="card-title">Purok pulse · last 6h</div>${badge('12 reports', 'info')}</div>
          ${chartBars([3, 5, 4, 8, 6, 10, 7, 12], ['', '', '', '', '', '', '', 'is-active'])}
          <div class="tiny muted mt4">3 households reported cloudy water. A BHW will check the nearest source.</div>
        </div>
        ${button('Submit pulse', 'primary block')}
        <div class="tiny muted center">Your name is not shown on the purok map. One pulse per household per day.</div>
      `,
    }),
  },
  {
    id: 'resident-map',
    role: 'resident',
    title: 'Purok map',
    purpose: 'Find safe sources, refilling stations and active problem areas nearby.',
    primary: 'Open a source or station',
    states: 'map loading; no pins; offline fallback grid; filter empty',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Purok map',
      active: 'map',
      back: true,
      body: `
        <div class="search-row">${ico('search')} Search source, station or purok</div>
        <div class="pill-row">${chip('All', true)}${chip('Safe')}${chip('Caution')}${chip('Unsafe')}${chip('Stations')}</div>
        ${mapBox('235px', [[28, 38, 'safe', 'Mabini Deep Well'], [55, 28, 'caution', 'Purok 2 Spring'], [68, 62, 'station', 'AquaRefill'], [42, 70, 'danger', 'Purok 3 shallow well']])}
        <div class="legend-row"><span><i style="background:var(--safe)"></i>Safe</span><span><i style="background:#d99a1c"></i>Caution</span><span><i style="background:var(--danger)"></i>Unsafe</span><span><i style="background:var(--accent)"></i>Station</span></div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Mabini Deep Well</div><div class="card-sub">Deep well · 120 m away · Purok 1</div></div>${badge('Safe', 'safe')}</div>
          <div class="row between mt8"><span class="tiny muted">Last test: 2 days ago · pH 7.2</span><span class="link tiny">Open →</span></div>
        </div>
        <div class="grid2">${button('List view', 'block')}${button('My location', 'block', { icon: 'map' })}</div>
      `,
    }),
  },
  {
    id: 'resident-report',
    role: 'resident',
    title: 'Report a problem',
    purpose: 'Capture a sanitation or water incident with category, urgency, location, photo and contact preference.',
    primary: 'Submit report',
    states: 'validation; photo too large; offline queued; SMS fallback',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Report a problem',
      active: 'report',
      back: true,
      body: `
        <div class="h1">What happened?</div>
        <div class="grid2">
          ${quickAction('droplet', 'Leaking pipe', 'Water loss')}
          ${quickAction('alert', 'No water', 'Supply cut')}
          ${quickAction('water', 'Dirty water', 'Colour or smell')}
          ${quickAction('station', 'Broken source', 'Well or tap')}
          ${quickAction('water', 'Drainage', 'Blocked canal')}
          ${quickAction('shield', 'Septic tank', 'Overflow or smell')}
        </div>
        <div class="section-title">How urgent is it?</div>
        ${segmented(['Low', 'Medium', 'High', 'Critical'], 1)}
        ${field('Where is it?', 'Purok 1 – Mabini · Near the purok hall', { icon: 'map' })}
        ${field('Describe the problem', 'e.g. Water has been leaking since this morning', { area: true })}
        ${photoGrid(2)}
        <div class="card soft">
          <div class="card-title">How should we reach you?</div>
          <div class="row mt6">${chip('In-app', true)}${chip('SMS')}${chip('Call')}</div>
        </div>
        ${checkRow('I confirm this report is accurate and may be shared with barangay staff.', true)}
        ${button('Submit report', 'primary block')}
        ${smsCard('No data? Text the barangay hotline with your purok and problem.')}
      `,
    }),
  },
  {
    id: 'resident-reports',
    role: 'resident',
    title: 'My reports',
    purpose: 'Track every report from submission to resolution and reopen if needed.',
    primary: 'Open a report timeline',
    states: 'empty; open/resolved filter; offline badge; search no results',
    device: 'mobile',
    body: () => mobileShell({
      title: 'My reports',
      active: 'report',
      back: true,
      body: `
        ${tabs([{ label: 'All', count: 6 }, { label: 'Open', count: 2 }, { label: 'Resolved', count: 4 }], 0)}
        <div class="search-row">${ico('search')} Search ticket or keyword</div>
        <div class="pill-row">${chip('All', true)}${chip('Leak')}${chip('No water')}${chip('Drainage')}${chip('Septic')}</div>
        ${incidentCard('Leaking pipe near purok hall', 'Purok 1 · Reported 2h ago · High', 'In progress', 'info')}
        ${incidentCard('Cloudy water since yesterday', 'Purok 1 · Reported yesterday · Medium', 'Assigned', 'info')}
        ${incidentCard('Blocked drainage on Mabini St.', 'Purok 1 · Reported 3 days ago · Low', 'Resolved', 'safe')}
        ${incidentCard('No water in Purok 1', 'Purok 1 · Reported 5 days ago · Critical', 'Closed', '')}
        ${infoNote('Tap a report to see its full timeline, photos and assigned BHW.')}
      `,
    }),
  },
  {
    id: 'resident-report-detail',
    role: 'resident',
    title: 'Report detail / timeline',
    purpose: 'Show the ticket status, evidence, staff updates and resolution confirmation.',
    primary: 'Confirm resolved or reopen',
    states: 'new; assigned; resolved; reopened; photo viewer',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Report details',
      active: 'report',
      back: true,
      footer: false,
      body: `
        <div class="row between"><div><div class="h2">Leaking pipe near purok hall</div><div class="micro muted">WT-2026-000123 · Purok 1 – Mabini</div></div>${badge('In progress', 'info')}</div>
        ${stepper(['Submitted', 'Verified', 'Assigned', 'Resolved'], 2)}
        <div class="card">
          <div class="grid2">
            <div><div class="label">Category</div><div class="tiny strong">Leaking pipe</div></div>
            <div><div class="label">Urgency</div><div class="tiny strong">High</div></div>
            <div><div class="label">Assigned to</div><div class="tiny strong">Ana Reyes · BHW P1</div></div>
            <div><div class="label">Reported</div><div class="tiny strong">Today, 8:10 AM</div></div>
          </div>
          <div class="divider"></div>
          <div class="tiny muted">Water has been leaking since this morning. The purok hall side is muddy and slippery.</div>
        </div>
        ${photoGrid(2)}
        <div class="card">
          <div class="card-title">Timeline</div>
          <div class="timeline mt8">
            ${timeline([
              ['Report submitted', 'You · Today 8:10 AM', true],
              ['Verified by BHW', 'Ana Reyes · Today 9:02 AM', true],
              ['Assigned to repair team', 'Barangay admin · Today 9:20 AM', true],
              ['Resolution photo uploaded', 'Repair team · Today 11:40 AM', false],
            ])}
          </div>
        </div>
        ${button('Confirm resolved', 'primary block')}
        ${button('Still not fixed — reopen', 'block')}
      `,
    }),
  },
  {
    id: 'resident-sources',
    role: 'resident',
    title: 'Water sources',
    purpose: 'Browse source profiles, status and latest test results before fetching water.',
    primary: 'Open source profile',
    states: 'search; status filter; no sources; offline cache',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Water sources',
      active: 'home',
      back: true,
      body: `
        <div class="search-row">${ico('search')} Search source or purok</div>
        <div class="pill-row">${chip('All', true)}${chip('Safe')}${chip('Caution')}${chip('Unsafe')}${chip('Deep well')}${chip('Spring')}</div>
        ${sourceCard('Mabini Deep Well', 'Deep well · Purok 1 · 120 m away', 'Safe', 'Last test: 2 days ago · pH 7.2', 'safe')}
        ${sourceCard('Purok 2 Spring', 'Spring · Purok 2 · 480 m away', 'Caution', 'Turbidity 7 NTU · Tested yesterday', 'caution')}
        ${sourceCard('Purok 3 Shallow Well', 'Shallow well · Purok 3 · 1.1 km away', 'Unsafe', 'Bacteria positive · Tested 3 days ago', 'danger')}
        ${sourceCard('Bonifacio Community Tap', 'Piped supply · Purok 3 · 900 m away', 'Safe', 'Last test: 5 days ago · pH 7.4', 'safe')}
        ${infoNote('Unsafe sources show the reason and the date of the last test. Report a problem if the water looks different.')}
      `,
    }),
  },
  {
    id: 'resident-source-detail',
    role: 'resident',
    title: 'Source detail',
    purpose: 'See a source’s status, test history, location and report a new problem.',
    primary: 'Report a problem with this source',
    states: 'no tests yet; unsafe reason; offline; photo viewer',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Source profile',
      active: 'home',
      back: true,
      footer: false,
      body: `
        ${mapBox('120px', [[52, 48, 'safe', 'Mabini Deep Well']])}
        <div class="row between"><div><div class="h2">Mabini Deep Well</div><div class="micro muted">Deep well · Purok 1 – Mabini</div></div>${badge('Safe', 'safe')}</div>
        <div class="grid3">
          ${stat('pH', '7.2', '6.5–8.5')}
          ${stat('Turbidity', '1.2 NTU', 'limit 5')}
          ${stat('Chlorine', '0.5 mg/L', '0.2–1.5')}
        </div>
        <div class="card">
          <div class="row between"><div class="card-title">Test history</div>${badge('12 tests', 'info')}</div>
          ${chartBars([6.8, 7.0, 7.2, 7.1, 7.2, 7.3, 7.2, 7.2], ['', '', '', '', '', '', '', 'safe'])}
          <div class="row between mt4"><span class="micro muted">Last 8 tests · 30 days</span><span class="link micro">See all →</span></div>
        </div>
        <div class="card soft">
          <div class="card-title">Latest BHW note</div>
          <div class="tiny muted mt4">“Clear, no smell. Chlorine residual is within range. Continue boiling before drinking.”</div>
          <div class="micro muted mt6">Ana Reyes · 2 days ago</div>
        </div>
        <div class="grid2">${button('Directions', 'block', { icon: 'map' })}${button('Report problem', 'primary block', { icon: 'plus' })}</div>
      `,
    }),
  }
);
})();
