/* ==========================================================================
   Barangay Admin screens · desktop-first
   ========================================================================== */

(function () {
const {
  desktopShell, button, field, chip, badge, ico, stat, statGrid, listRow,
  mapBox, chartBars, progress, scoreRing, checklist, timeline, tabs, segmented,
  infoNote, warnNote, dangerNote, empty,
} = WT;

const dataTable = (headers, rows) => `<div class="table-wrap"><table class="table">
  <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;

const toolbar = (search, filters, actions = '') => `<div class="toolbar">
  <div class="search-row">${ico('search')} ${search}</div>
  ${filters}
  <span class="grow"></span>
  ${actions}
</div>`;

WT.screens.push(
  {
    id: 'admin-dashboard',
    role: 'admin',
    title: 'Barangay overview',
    purpose: 'One-screen command centre for incidents, source safety, outages, sanitation and health risk.',
    primary: 'Triage the highest-priority item',
    states: 'loading; no incidents; offline; date-range empty',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Overview',
      title: 'Barangay overview',
      actions: `${button('Last 30 days', 'small', { icon: 'calendar' })}${button('Export', 'small', { icon: 'download' })}`,
      body: `
        ${toolbar('Search ticket, source or purok', `${chip('All puroks', true)}${chip('Purok 1')}${chip('Purok 2')}`, `${button('Refresh', 'small', { icon: 'sync' })}`)}
        <div class="grid4">
          ${stat('Open incidents', '12', '3 critical · 4 overdue')}
          ${stat('Unsafe sources', '2', '1 new this week')}
          ${stat('Active outages', '1', 'Purok 1, 2, 3')}
          ${stat('Sanitation compliance', '84%', '21 of 25 households')}
        </div>
        <div class="desktop-grid">
          <div class="card">
            <div class="row between"><div><div class="card-title">Water pulse · last 14 days</div><div class="card-sub">Clear vs. problem reports</div></div>${badge('+8% clear', 'safe')}</div>
            ${chartBars([8, 10, 9, 12, 11, 14, 13, 16, 15, 17, 16, 19, 18, 20], ['', '', '', '', '', '', '', '', '', '', '', '', '', 'safe'])}
            <div class="legend-row mt4"><span><i style="background:#9fcf9f"></i>Clear</span><span><i style="background:#e8c17a"></i>Caution</span><span><i style="background:#e39a94"></i>Unsafe</span></div>
          </div>
          <div class="card">
            <div class="row between"><div><div class="card-title">Purok risk map</div><div class="card-sub">Unsafe sources and open tickets</div></div><span class="link micro">Open map →</span></div>
            ${mapBox('178px', [[30, 36, 'safe'], [55, 26, 'caution'], [67, 58, 'station'], [42, 68, 'danger'], [20, 62, 'caution']])}
            <div class="legend-row mt4"><span><i style="background:var(--safe)"></i>Safe</span><span><i style="background:#d99a1c"></i>Caution</span><span><i style="background:var(--danger)"></i>Unsafe</span><span><i style="background:var(--accent)"></i>Station</span></div>
          </div>
        </div>
        <div class="desktop-grid wide">
          <div class="card">
            <div class="row between"><div class="card-title">Priority incidents</div><span class="link micro">View all →</span></div>
            ${dataTable(['Ticket', 'Category', 'Purok', 'Urgency', 'Status', 'Age'], [
              ['<span class="table-title">WT-2026-000123</span><div class="table-sub">Leaking pipe</div>', 'Leak', 'P1', badge('High', 'caution'), badge('In progress', 'info'), '2h'],
              ['<span class="table-title">WT-2026-000121</span><div class="table-sub">Overflowing septic</div>', 'Septic', 'P2', badge('Critical', 'danger'), badge('Assigned', 'info'), '4h'],
              ['<span class="table-title">WT-2026-000118</span><div class="table-sub">Cloudy water</div>', 'Water quality', 'P1', badge('Medium', ''), badge('Resolved', 'safe'), '1d'],
            ])}
          </div>
          <div class="stack">
            <div class="card">
              <div class="row between"><div class="card-title">Health risk by purok</div>${badge('This week', 'info')}</div>
              <div class="list mt6">
                ${listRow('health', 'Purok 1', 'Risk 62 · moderate', badge('Watch', 'caution'))}
                ${listRow('health', 'Purok 3', 'Risk 78 · high', badge('High', 'danger'))}
                ${listRow('health', 'Purok 5', 'Risk 34 · low', badge('Low', 'safe'))}
              </div>
            </div>
            <div class="card soft">
              <div class="card-title">Quick actions</div>
              <div class="grid2 mt6">
                ${button('Post advisory', 'small', { icon: 'bell' })}
                ${button('Post outage', 'small', { icon: 'cloud' })}
                ${button('Add source', 'small', { icon: 'plus' })}
                ${button('Approve staff', 'small', { icon: 'user' })}
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-reports',
    role: 'admin',
    title: 'Analytics & reports',
    purpose: 'Filtered KPIs, trends, purok scorecard and CSV/PDF export for barangay reporting.',
    primary: 'Export CSV or PDF',
    states: 'no data for range; loading; export progress; filter empty',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Reports',
      title: 'Analytics & reports',
      actions: `${button('CSV', 'small', { icon: 'download' })}${button('PDF', 'small primary', { icon: 'download' })}`,
      body: `
        ${toolbar('Search purok or category', `${chip('Last 30 days', true)}${chip('Purok 1')}${chip('Purok 2')}${chip('Purok 3')}`, `${button('Apply filters', 'small', { icon: 'filter' })}`)}
        <div class="grid4">
          ${stat('Reports submitted', '128', '↑ 12% vs previous')}
          ${stat('Resolved', '104', '81% resolution rate')}
          ${stat('Median resolution', '18h', 'target 24h')}
          ${stat('Unsafe sources', '2', 'of 10 sources')}
        </div>
        <div class="desktop-grid even">
          <div class="card">
            <div class="row between"><div><div class="card-title">Rating trend</div><div class="card-sub">Clear vs. problem reports</div></div>${badge('14 days', 'info')}</div>
            ${chartBars([8, 10, 9, 12, 11, 14, 13, 16, 15, 17, 16, 19, 18, 20], ['', '', '', '', '', '', '', '', '', '', '', '', '', 'safe'])}
          </div>
          <div class="card">
            <div class="row between"><div><div class="card-title">Incidents by category</div><div class="card-sub">Filtered period</div></div>${badge('128 total', 'info')}</div>
            ${chartBars([42, 26, 18, 14, 12, 10, 6], ['danger', 'caution', '', '', '', '', ''])}
            <div class="legend-row mt4"><span>Leak</span><span>No water</span><span>Water quality</span><span>Drainage</span><span>Septic</span></div>
          </div>
        </div>
        <div class="desktop-grid wide">
          <div class="card">
            <div class="row between"><div class="card-title">Purok scorecard</div><span class="link micro">Open sanitation →</span></div>
            ${dataTable(['Purok', 'Reports', 'Resolved', 'Median time', 'Compliance'], [
              ['Purok 1 – Mabini', '38', '32', '14h', '<span class="badge safe">92%</span>'],
              ['Purok 2 – Rizal', '27', '22', '21h', '<span class="badge caution">84%</span>'],
              ['Purok 3 – Bonifacio', '31', '24', '19h', '<span class="badge caution">78%</span>'],
              ['Purok 4 – Del Pilar', '18', '16', '12h', '<span class="badge safe">96%</span>'],
              ['Purok 5 – Malinis', '14', '10', '28h', '<span class="badge danger">68%</span>'],
            ])}
          </div>
          <div class="stack">
            <div class="card">
              <div class="card-title">Resolution time</div>
              <div class="card-sub">Target 24h · median 18h</div>
              ${chartBars([28, 24, 22, 20, 19, 18], ['', '', '', '', '', 'safe'])}
            </div>
            <div class="card soft">
              <div class="card-title">Export contents</div>
              <div class="tiny muted mt4">Summary KPIs, category table, purok scorecard and all filtered incidents. No resident names.</div>
              ${button('Download PDF report', 'primary block small', { icon: 'download' })}
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-incidents',
    role: 'admin',
    title: 'Incident queue',
    purpose: 'Triage, filter, assign and open every ticket from one table.',
    primary: 'Open a ticket',
    states: 'empty; overdue; assigned; resolved; bulk actions',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Incidents',
      title: 'Incidents',
      actions: `${button('Export', 'small', { icon: 'download' })}${button('New incident', 'small primary', { icon: 'plus' })}`,
      body: `
        ${toolbar('Search ticket, keyword or reporter', `${chip('All', true)}${chip('Open', true)}${chip('Overdue')}${chip('Critical')}`, `${button('Filters', 'small', { icon: 'filter' })}`)}
        ${dataTable(['Ticket', 'Category', 'Purok', 'Urgency', 'Status', 'Assignee', 'Age', 'Action'], [
          ['<span class="table-title">WT-2026-000123</span><div class="table-sub">Leaking pipe</div>', 'Leak', 'P1', badge('High', 'caution'), badge('In progress', 'info'), 'Ana Reyes', '2h', '<span class="link">Open</span>'],
          ['<span class="table-title">WT-2026-000121</span><div class="table-sub">Overflowing septic</div>', 'Septic', 'P2', badge('Critical', 'danger'), badge('Assigned', 'info'), 'Ben Cruz', '4h', '<span class="link">Open</span>'],
          ['<span class="table-title">WT-2026-000118</span><div class="table-sub">Cloudy water</div>', 'Water quality', 'P1', badge('Medium', ''), badge('Resolved', 'safe'), 'Ana Reyes', '1d', '<span class="link">Open</span>'],
          ['<span class="table-title">WT-2026-000116</span><div class="table-sub">Blocked drainage</div>', 'Drainage', 'P4', badge('Low', ''), badge('Submitted', ''), 'Unassigned', '2d', '<span class="link">Assign</span>'],
          ['<span class="table-title">WT-2026-000112</span><div class="table-sub">No water supply</div>', 'No water', 'P5', badge('High', 'caution'), badge('Verified', 'info'), 'Cita Lim', '3d', '<span class="link">Open</span>'],
          ['<span class="table-title">WT-2026-000108</span><div class="table-sub">Dirty water</div>', 'Water quality', 'P3', badge('Medium', ''), badge('Closed', ''), 'Dario Gomez', '5d', '<span class="link">Open</span>'],
        ])}
        <div class="pagination"><span>Showing 1–6 of 128</span><div class="pages"><span class="page is-active">1</span><span class="page">2</span><span class="page">3</span><span class="page">…</span><span class="page">22</span></div></div>
      `,
    }),
  },
  {
    id: 'admin-incident-detail',
    role: 'admin',
    title: 'Incident detail / triage',
    purpose: 'Verify, assign, update, resolve and audit a ticket without leaving the page.',
    primary: 'Update status or assign',
    states: 'submitted; verified; assigned; resolved; reopened; SLA breach',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Incidents',
      title: 'Incident WT-2026-000123',
      subtitle: 'Purok 1 – Mabini · submitted today at 8:10 AM',
      actions: `${button('Back to queue', 'small', { icon: 'arrowLeft' })}${button('Resolve', 'small primary', { icon: 'check' })}`,
      body: `
        <div class="desktop-grid wide">
          <div class="stack">
            <div class="card">
              <div class="row between"><div><div class="h2">Leaking pipe near purok hall</div><div class="micro muted">Leak · High urgency · Reported by Juan dela Cruz</div></div>${badge('In progress', 'info')}</div>
              ${WT.stepper(['Submitted', 'Verified', 'Assigned', 'Resolved'], 2)}
              <div class="divider"></div>
              <div class="tiny muted">Water has been leaking since this morning. The purok hall side is muddy and slippery. Two households have low pressure.</div>
              <div class="photo-grid mt8"><div class="photo-thumb"></div><div class="photo-thumb"></div><div class="photo-add">${ico('camera')}<span>Add evidence</span></div></div>
            </div>
            <div class="card">
              <div class="row between"><div class="card-title">Timeline & audit</div>${badge('4 events', 'info')}</div>
              <div class="timeline mt8">
                ${WT.timeline([
                  ['Report submitted', 'Juan dela Cruz · 8:10 AM', true],
                  ['Verified by BHW', 'Ana Reyes · 9:02 AM', true],
                  ['Assigned to repair team', 'Maria Santos · 9:20 AM', true],
                  ['Resolution photo uploaded', 'Repair team · 11:40 AM', false],
                ])}
              </div>
            </div>
          </div>
          <div class="stack">
            <div class="card">
              <div class="card-title">Triage</div>
              <div class="grid2 mt6">
                ${field('Status', 'In progress', { select: true })}
                ${field('Assignee', 'Ana Reyes', { select: true })}
                ${field('Urgency', 'High', { select: true })}
                ${field('SLA', 'Due in 18h', {})}
              </div>
              ${button('Save changes', 'primary block small')}
            </div>
            <div class="card">
              <div class="card-title">Resident contact</div>
              <div class="list mt6">
                ${listRow('user', 'Juan dela Cruz', 'Purok 1 · HH-P1-014', badge('Resident', ''))}
                ${listRow('phone', '0917 000 0014', 'Preferred: in-app', '')}
              </div>
              ${warnNote('Contact details are visible to staff only and are redacted from exports.')}
            </div>
            <div class="card soft">
              <div class="card-title">Add a public remark</div>
              ${field('Remark', 'e.g. Repair team will arrive at 2 PM.', { area: true })}
              ${button('Post update', 'block small')}
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-sources',
    role: 'admin',
    title: 'Water sources',
    purpose: 'Manage source profiles, status, QR codes and test schedules.',
    primary: 'Add or open a source',
    states: 'no sources; unsafe; test overdue; QR not generated',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Sources',
      title: 'Water sources',
      actions: `${button('Export', 'small', { icon: 'download' })}${button('Add source', 'small primary', { icon: 'plus' })}`,
      body: `
        ${toolbar('Search source or purok', `${chip('All', true)}${chip('Safe')}${chip('Caution')}${chip('Unsafe')}${chip('Test overdue')}`, `${button('Map view', 'small', { icon: 'map' })}`)}
        ${dataTable(['Source', 'Type', 'Purok', 'Status', 'Last test', 'Next due', 'QR', 'Action'], [
          ['<span class="table-title">Mabini Deep Well</span><div class="table-sub">WT-P1-004</div>', 'Deep well', 'P1', badge('Safe', 'safe'), '2 days ago', '28 days', badge('Ready', 'info'), '<span class="link">Open</span>'],
          ['<span class="table-title">Purok 2 Spring</span><div class="table-sub">WT-P2-002</div>', 'Spring', 'P2', badge('Caution', 'caution'), 'Yesterday', '29 days', badge('Ready', 'info'), '<span class="link">Open</span>'],
          ['<span class="table-title">Purok 3 Shallow Well</span><div class="table-sub">WT-P3-006</div>', 'Shallow well', 'P3', badge('Unsafe', 'danger'), '3 days ago', '27 days', badge('Ready', 'info'), '<span class="link">Open</span>'],
          ['<span class="table-title">Bonifacio Community Tap</span><div class="table-sub">WT-P3-008</div>', 'Piped supply', 'P3', badge('Safe', 'safe'), '5 days ago', '25 days', badge('Ready', 'info'), '<span class="link">Open</span>'],
          ['<span class="table-title">Malinis Rain Catchment</span><div class="table-sub">WT-P5-010</div>', 'Rain catchment', 'P5', badge('Caution', 'caution'), '34 days ago', 'Overdue 4d', badge('Missing', 'danger'), '<span class="link">Open</span>'],
        ])}
        <div class="pagination"><span>Showing 1–5 of 10</span><div class="pages"><span class="page is-active">1</span><span class="page">2</span></div></div>
      `,
    }),
  },
  {
    id: 'admin-stations',
    role: 'admin',
    title: 'Refilling stations',
    purpose: 'Track station compliance, prices and inspection schedules.',
    primary: 'Add or inspect a station',
    states: 'compliant; for improvement; non-compliant; closed',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Stations',
      title: 'Refilling stations',
      actions: `${button('Export', 'small', { icon: 'download' })}${button('Add station', 'small primary', { icon: 'plus' })}`,
      body: `
        ${toolbar('Search station or street', `${chip('All', true)}${chip('Compliant')}${chip('For improvement')}${chip('Closed')}`, `${button('Map view', 'small', { icon: 'map' })}`)}
        ${dataTable(['Station', 'Purok', 'Price', 'Compliance', 'Last inspection', 'Next due', 'Action'], [
          ['<span class="table-title">AquaRefill Purok 1</span><div class="table-sub">Mabini St.</div>', 'P1', '₱25 / 5 gal', badge('Compliant', 'safe'), '8 days ago', '22 days', '<span class="link">Inspect</span>'],
          ['<span class="table-title">San Isidro Water Station</span><div class="table-sub">Rizal Ave.</div>', 'P2', '₱20 / 5 gal', badge('For improvement', 'caution'), '12 days ago', '18 days', '<span class="link">Inspect</span>'],
          ['<span class="table-title">Purok 5 Refilling Hub</span><div class="table-sub">Malinis St.</div>', 'P5', '₱22 / 5 gal', badge('Non-compliant', 'danger'), '31 days ago', 'Overdue 1d', '<span class="link">Inspect</span>'],
          ['<span class="table-title">Bonifacio Pure Water</span><div class="table-sub">Bonifacio St.</div>', 'P3', '₱24 / 5 gal', badge('Compliant', 'safe'), '4 days ago', '26 days', '<span class="link">Inspect</span>'],
        ])}
        <div class="grid3">
          ${stat('Stations', '5', '3 compliant')}
          ${stat('Inspections due', '2', 'this week')}
          ${stat('Average score', '86', 'out of 100')}
        </div>
      `,
    }),
  },
  {
    id: 'admin-outages',
    role: 'admin',
    title: 'Outage board',
    purpose: 'Post and update water interruptions, ETA and affected puroks.',
    primary: 'Post or update an outage',
    states: 'active; resolved; ETA changed; no outage',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Outages',
      title: 'Outage board',
      actions: `${button('Post outage', 'small primary', { icon: 'plus' })}`,
      body: `
        <div class="desktop-grid wide">
          <div class="stack">
            <div class="card danger">
              <div class="row between"><div><div class="h2">Main line break along National Road</div><div class="micro muted">Purok 1, 2 and 3 · 86 households affected</div></div>${badge('Active', 'danger')}</div>
              <div class="row between mt8"><span class="tiny"><b>ETA</b> 4:00 PM today</span><span class="link micro">Edit ETA →</span></div>
              <div class="progress danger mt8"><i style="width:65%"></i></div>
              <div class="micro muted mt4">14 residents confirmed water is still out · last update 18 min ago.</div>
            </div>
            <div class="card">
              <div class="card-title">Recent outages</div>
              ${dataTable(['Outage', 'Puroks', 'Started', 'Duration', 'Status'], [
                ['Purok 2 pump repair', 'P2', 'Yesterday 7:00 AM', '5h', badge('Resolved', 'safe')],
                ['Purok 5 low pressure', 'P5', '3 days ago', '2h', badge('Resolved', 'safe')],
                ['National Road line break', 'P1, P2, P3', 'Today 7:40 AM', 'Ongoing', badge('Active', 'danger')],
              ])}
            </div>
          </div>
          <div class="stack">
            <div class="card">
              <div class="card-title">Post an outage</div>
              <div class="grid2 mt6">
                ${field('Affected puroks', 'Purok 1, 2, 3', { select: true })}
                ${field('Reason', 'Line break', { select: true })}
                ${field('Start time', 'Today, 7:40 AM')}
                ${field('ETA', 'Today, 4:00 PM')}
              </div>
              ${field('Public message', 'Repair team is on site. Please store water.', { area: true })}
              ${button('Publish outage', 'primary block small')}
            </div>
            <div class="card soft">
              <div class="card-title">ETA bump rule</div>
              <div class="tiny muted mt4">After 3 “still no water” confirmations, the ETA field is highlighted and the admin is prompted to update the board.</div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-sanitation',
    role: 'admin',
    title: 'Sanitation scorecards',
    purpose: 'See purok compliance, desludging due dates and household-level follow-up.',
    primary: 'Open a household or export',
    states: 'no surveys; overdue; compliant; export',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Sanitation',
      title: 'Sanitation',
      actions: `${button('Export', 'small', { icon: 'download' })}${button('New survey', 'small primary', { icon: 'plus' })}`,
      body: `
        ${toolbar('Search household or purok', `${chip('All puroks', true)}${chip('Due')}${chip('Overdue')}${chip('Compliant')}`, `${button('Filters', 'small', { icon: 'filter' })}`)}
        <div class="grid4">
          ${stat('Households surveyed', '25', '100% coverage')}
          ${stat('Compliant', '21', '84%')}
          ${stat('Desludging due', '3', 'next 90 days')}
          ${stat('Overdue', '2', 'follow-up needed')}
        </div>
        <div class="desktop-grid wide">
          <div class="card">
            <div class="row between"><div class="card-title">Purok compliance</div>${badge('This quarter', 'info')}</div>
            ${dataTable(['Purok', 'Households', 'Compliant', 'Score', 'Desludging due'], [
              ['Purok 1 – Mabini', '5', '5', '<span class="badge safe">92%</span>', '1'],
              ['Purok 2 – Rizal', '5', '4', '<span class="badge caution">84%</span>', '1'],
              ['Purok 3 – Bonifacio', '5', '3', '<span class="badge caution">78%</span>', '1'],
              ['Purok 4 – Del Pilar', '5', '5', '<span class="badge safe">96%</span>', '0'],
              ['Purok 5 – Malinis', '5', '4', '<span class="badge danger">68%</span>', '0'],
            ])}
          </div>
          <div class="stack">
            <div class="card">
              <div class="row between"><div class="card-title">Compliance rate</div>${badge('84%', 'safe')}</div>
              ${chartBars([70, 74, 76, 80, 78, 82, 84], ['', '', '', '', '', '', 'safe'])}
              <div class="micro muted mt4">Target: 90% by Q4.</div>
            </div>
            <div class="card soft">
              <div class="card-title">Follow-up queue</div>
              <div class="list mt6">
                ${listRow('water', 'HH-P5-022 · waste segregation', 'Purok 5 · due today', badge('Due', 'caution'))}
                ${listRow('clock', 'HH-P2-009 · desludging', 'Purok 2 · overdue 12d', badge('Overdue', 'danger'))}
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-health',
    role: 'admin',
    title: 'Health correlation',
    purpose: 'See water–health risk by purok and log anonymised illness counts.',
    primary: 'Log weekly cases',
    states: 'no data; elevated risk; filter; privacy notice',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Health',
      title: 'Health & water',
      actions: `${button('Log cases', 'small primary', { icon: 'plus' })}`,
      body: `
        ${toolbar('Search purok', `${chip('This week', true)}${chip('Last 4 weeks')}${chip('Purok 1')}${chip('Purok 3')}`, `${button('Refresh', 'small', { icon: 'sync' })}`)}
        <div class="grid4">
          ${stat('Purok 1', '62', 'moderate risk')}
          ${stat('Purok 2', '48', 'low risk')}
          ${stat('Purok 3', '78', 'high risk')}
          ${stat('Purok 5', '34', 'low risk')}
        </div>
        <div class="desktop-grid wide">
          <div class="card">
            <div class="row between"><div><div class="card-title">Risk by purok</div><div class="card-sub">4-week illness cases + complaints + unsafe tests</div></div>${badge('Anonymised', 'info')}</div>
            ${chartBars([34, 48, 78, 42, 34], ['safe', '', 'danger', '', 'safe'])}
            <div class="legend-row mt4"><span><i style="background:var(--safe)"></i>Low</span><span><i style="background:#d99a1c"></i>Moderate</span><span><i style="background:var(--danger)"></i>High</span></div>
          </div>
          <div class="card">
            <div class="card-title">Illness cases · last 4 weeks</div>
            ${dataTable(['Purok', 'Cases', 'Trend', 'Risk'], [
              ['Purok 1', '12', badge('Up', 'caution'), badge('Moderate', 'caution')],
              ['Purok 2', '7', badge('Flat', ''), badge('Low', 'safe')],
              ['Purok 3', '16', badge('Up', 'danger'), badge('High', 'danger')],
              ['Purok 5', '5', badge('Down', 'safe'), badge('Low', 'safe')],
            ])}
          </div>
        </div>
        <div class="card soft">
          <div class="row between"><div><div class="card-title">Privacy guardrail</div><div class="tiny muted">Only purok, age band, sex and onset week are stored. No names, addresses or household links.</div></div>${ico('shield')}</div>
        </div>
      `,
    }),
  },
  {
    id: 'admin-users',
    role: 'admin',
    title: 'Users & approvals',
    purpose: 'Approve BHW accounts, manage roles and review resident access.',
    primary: 'Approve or update a user',
    states: 'pending; active; suspended; search; no results',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Users',
      title: 'Users & approvals',
      actions: `${button('Invite staff', 'small primary', { icon: 'plus' })}`,
      body: `
        ${tabs([{ label: 'Staff', count: 7 }, { label: 'Residents', count: 15 }, { label: 'Pending', count: 1 }], 0)}
        ${toolbar('Search name, email or purok', `${chip('All', true)}${chip('BHW')}${chip('Admin')}${chip('Suspended')}`, `${button('Export', 'small', { icon: 'download' })}`)}
        <div class="card caution">
          <div class="row between"><div><div class="card-title">1 pending BHW account</div><div class="micro muted">Liza Mercado · Purok 2 · requested 2 days ago</div></div><div class="row">${button('Review', 'small', { icon: 'eye' })}${button('Approve', 'small primary', { icon: 'check' })}</div></div>
        </div>
        ${dataTable(['Name', 'Role', 'Purok', 'Status', 'Last active', 'Action'], [
          ['<span class="table-title">Maria Santos</span><div class="table-sub">admin@watertrack.ph</div>', badge('Admin', 'dark'), 'P1', badge('Active', 'safe'), 'Today', '<span class="link">Edit</span>'],
          ['<span class="table-title">Ana Reyes</span><div class="table-sub">bhw1@watertrack.ph</div>', badge('BHW', 'info'), 'P1', badge('Active', 'safe'), 'Today', '<span class="link">Edit</span>'],
          ['<span class="table-title">Ben Cruz</span><div class="table-sub">bhw2@watertrack.ph</div>', badge('BHW', 'info'), 'P2', badge('Active', 'safe'), 'Yesterday', '<span class="link">Edit</span>'],
          ['<span class="table-title">Cita Lim</span><div class="table-sub">bhw3@watertrack.ph</div>', badge('BHW', 'info'), 'P3', badge('Active', 'safe'), '2 days ago', '<span class="link">Edit</span>'],
          ['<span class="table-title">Dario Gomez</span><div class="table-sub">bhw4@watertrack.ph</div>', badge('BHW', 'info'), 'P4', badge('Suspended', 'danger'), '1 week ago', '<span class="link">Edit</span>'],
        ])}
        <div class="pagination"><span>Showing 1–5 of 7 staff</span><div class="pages"><span class="page is-active">1</span><span class="page">2</span></div></div>
      `,
    }),
  },
  {
    id: 'admin-settings',
    role: 'admin',
    title: 'Barangay settings',
    purpose: 'Configure water thresholds, operations, SMS fallback, privacy retention and barangay identity.',
    primary: 'Save settings',
    states: 'validation error; saved; read-only profile; unsaved changes',
    device: 'desktop',
    body: () => desktopShell({
      active: 'Settings',
      title: 'Barangay settings',
      actions: `${button('Reset', 'small')}${button('Save settings', 'small primary', { icon: 'check' })}`,
      body: `
        <div class="desktop-grid even">
          <div class="stack">
            <div class="card">
              <div class="card-title">Water quality thresholds</div>
              <div class="card-sub">Used by every BHW test and source status badge.</div>
              <div class="grid2 mt8">
                ${field('Minimum pH', '6.5')}
                ${field('Maximum pH', '8.5')}
                ${field('Turbidity limit (NTU)', '5')}
                ${field('Minimum chlorine (mg/L)', '0.2')}
                ${field('Maximum chlorine (mg/L)', '1.5')}
                ${field('Pulse cluster threshold', '3')}
              </div>
            </div>
            <div class="card">
              <div class="card-title">Operations</div>
              <div class="grid2 mt8">
                ${field('Source test interval (days)', '30')}
                ${field('Station inspection interval (days)', '30')}
                ${field('Desludging interval (years)', '5')}
                ${field('Auto-close resolved tickets (days)', '7')}
                ${field('ETA bump confirmations', '3')}
                ${field('Pulse cluster window (hours)', '6')}
              </div>
            </div>
          </div>
          <div class="stack">
            <div class="card">
              <div class="card-title">SMS fallback</div>
              <div class="card-sub">Shown when a resident has no data connection.</div>
              <div class="grid2 mt8">
                ${field('SMS hotline number', '0917 000 0000')}
                ${field('Fallback enabled', 'On', { select: true })}
              </div>
              ${infoNote('SMS uses the phone’s composer. No gateway is required for the fallback link.')}
            </div>
            <div class="card">
              <div class="card-title">Privacy & retention</div>
              <div class="grid2 mt8">
                ${field('Retention period (days)', '365')}
                ${field('Health data access', 'BHW + Admin', { select: true })}
              </div>
              ${warnNote('Health data is anonymised at source. Do not add names or addresses to illness records.')}
            </div>
            <div class="card soft">
              <div class="card-title">Barangay profile</div>
              <div class="list mt6">
                ${listRow('shield', 'Barangay San Isidro', 'Los Baños, Laguna · 14.1691, 121.2411', badge('Read-only', ''))}
                ${listRow('phone', '0917 000 0000', 'Public hotline', '')}
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  }
);
})();
