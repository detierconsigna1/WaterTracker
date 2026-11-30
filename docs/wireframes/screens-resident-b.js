/* ==========================================================================
   Resident screens · part B
   ========================================================================== */

(function () {
const {
  mobileShell, button, chip, badge, ico, stat, listRow, mapBox, chartBars,
  scoreRing, checklist, timeline, progress, advisoryCard, smsCard, infoNote,
  warnNote, dangerNote, segmented, empty, field,
} = WT;

WT.screens.push(
  {
    id: 'resident-stations',
    role: 'resident',
    title: 'Refilling stations',
    purpose: 'Compare nearby refilling stations by price, water type, compliance and distance.',
    primary: 'Open a station',
    states: 'list/map; no stations; closed; price updated',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Refilling stations',
      active: 'home',
      back: true,
      body: `
        <div class="search-row">${ico('search')} Search station or street</div>
        <div class="row between">
          ${segmented(['List', 'Map'], 0)}
          ${chip('Open now', true)}
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">AquaRefill Purok 1</div><div class="card-sub">Mabini St. · 300 m away · Open until 8 PM</div></div>${badge('Compliant', 'safe')}</div>
          <div class="row between mt8"><span class="tiny strong">₱25 / 5 gal</span><span class="micro muted">Purified · Delivery available</span></div>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">San Isidro Water Station</div><div class="card-sub">Rizal Ave. · 650 m away · Open until 7 PM</div></div>${badge('For improvement', 'caution')}</div>
          <div class="row between mt8"><span class="tiny strong">₱20 / 5 gal</span><span class="micro muted">Spring water · Pick-up only</span></div>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Purok 5 Refilling Hub</div><div class="card-sub">Malinis St. · 1.2 km away · Closed today</div></div>${badge('Closed', '')}</div>
          <div class="row between mt8"><span class="tiny strong">₱22 / 5 gal</span><span class="micro muted">Purified · No delivery</span></div>
        </div>
        ${infoNote('Prices are set by the station and may change. Compliance is based on the latest barangay inspection.')}
      `,
    }),
  },
  {
    id: 'resident-station-detail',
    role: 'resident',
    title: 'Station detail',
    purpose: 'Check price, schedule, services and inspection score before buying water.',
    primary: 'Call or report an issue',
    states: 'open/closed; no inspection; price changed; map directions',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Station profile',
      active: 'home',
      back: true,
      footer: false,
      body: `
        <div class="row between"><div><div class="h2">AquaRefill Purok 1</div><div class="micro muted">Mabini St. · Purok 1 · 300 m away</div></div>${badge('Compliant', 'safe')}</div>
        <div class="card safe">
          <div class="row between">
            <div class="row">${scoreRing(92, '')}<div><div class="card-title">Inspection score</div><div class="micro muted">Last inspected 8 days ago</div></div></div>
            <span class="link micro">See checklist →</span>
          </div>
        </div>
        <div class="grid3">
          ${stat('Price', '₱25', 'per 5 gallons')}
          ${stat('Open', '8 AM–8 PM', 'Mon–Sat')}
          ${stat('Delivery', 'Yes', 'within Purok 1')}
        </div>
        <div class="card">
          <div class="card-title">Services</div>
          <div class="row wrap mt6">${chip('Purified water')}${chip('Container refill')}${chip('Delivery')}${chip('GCash')}</div>
        </div>
        <div class="card">
          <div class="card-title">Latest inspection</div>
          <div class="checklist mt6">
            ${checklist([
              ['Water treatment records', 'Updated daily', 'pass'],
              ['Container sanitation', 'Rinsed and covered', 'pass'],
              ['Staff hygiene', 'Handwashing available', 'pass'],
            ])}
          </div>
        </div>
        <div class="grid2">${button('Call station', 'block', { icon: 'phone' })}${button('Report issue', 'primary block', { icon: 'plus' })}</div>
      `,
    }),
  },
  {
    id: 'resident-outages',
    role: 'resident',
    title: 'Outage board',
    purpose: 'See active water interruptions, affected puroks, ETA and confirm if water is still out.',
    primary: 'Confirm still no water',
    states: 'no active outage; ETA changed; resolved; offline',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Outage board',
      active: 'home',
      back: true,
      body: `
        <div class="card danger">
          <div class="row between"><span class="badge danger">Active</span><span class="micro muted">Updated 18 min ago</span></div>
          <div class="h2 mt6">Main line break along National Road</div>
          <div class="tiny muted mt4">Affects Purok 1, 2 and 3 · 86 households</div>
          <div class="row between mt8"><span class="tiny"><b>ETA</b> 4:00 PM today</span><span class="link micro">See updates →</span></div>
        </div>
        <div class="card">
          <div class="card-title">Is your water still out?</div>
          <div class="tiny muted mt4">Your confirmation helps the barangay update the ETA.</div>
          <div class="grid2 mt8">${button('Still no water', 'primary block')}${button('Water is back', 'block')}</div>
        </div>
        <div class="card">
          <div class="card-title">Outage timeline</div>
          <div class="timeline mt8">
            ${timeline([
              ['Outage reported', 'Purok 1 · 7:40 AM', true],
              ['Repair team dispatched', 'Barangay admin · 8:05 AM', true],
              ['ETA updated to 4:00 PM', 'Repair team · 11:20 AM', true],
              ['Water restored', 'Pending confirmation', false],
            ])}
          </div>
        </div>
        <div class="section-title">Past outages</div>
        <div class="list">
          ${listRow('cloud', 'Purok 2 pump repair', 'Resolved yesterday · 5h', badge('Resolved', 'safe'))}
          ${listRow('cloud', 'Purok 5 low pressure', 'Resolved 3 days ago · 2h', badge('Resolved', 'safe'))}
        </div>
        ${button('Report an outage', 'block', { icon: 'plus' })}
      `,
    }),
  },
  {
    id: 'resident-sanitation',
    role: 'resident',
    title: 'Sanitation scorecard',
    purpose: 'Show household sanitation status, desludging due date and practical next steps.',
    primary: 'Request an inspection',
    states: 'no survey; due soon; overdue; staff-only notes hidden',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Sanitation',
      active: 'home',
      back: true,
      body: `
        <div class="row between"><div><div class="h1">Your household</div><div class="tiny muted">Purok 1 – Mabini · HH-P1-014</div></div>${badge('Compliant', 'safe')}</div>
        <div class="card safe">
          <div class="row between">
            <div class="row">${scoreRing(88, '')}<div><div class="card-title">Sanitation score</div><div class="micro muted">Last survey: 12 Sep 2026</div></div></div>
            ${badge('Good', 'safe')}
          </div>
          ${progress(88, 'safe')}
          <div class="micro muted mt4">Based on toilet, water, handwashing and waste handling.</div>
        </div>
        <div class="card">
          <div class="card-title">Next actions</div>
          <div class="list mt6">
            ${listRow('clock', 'Desludging due', 'March 2027 · 5-year interval', badge('Upcoming', 'info'))}
            ${listRow('water', 'Repair handwashing tap', 'Minor leak reported by BHW', badge('Due soon', 'caution'))}
            ${listRow('check', 'Cover water container', 'Keep stored water safe', badge('Tip', ''))}
          </div>
        </div>
        <div class="card soft">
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
        ${button('Request an inspection', 'primary block')}
        ${infoNote('Staff notes and household contact details are never shown on this page.')}
      `,
    }),
  },
  {
    id: 'resident-health',
    role: 'resident',
    title: 'Health & water',
    purpose: 'Privacy-safe view of purok risk, water safety, advisories and prevention guidance.',
    primary: 'Find a health center',
    states: 'no data; elevated risk; advisory active; offline',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Health & water',
      active: 'home',
      back: true,
      body: `
        <div class="row between"><div><div class="h1">Purok 1 health watch</div><div class="tiny muted">Updated this week · staff-only data anonymised</div></div>${badge('Moderate', 'caution')}</div>
        <div class="card caution">
          <div class="row between"><div><div class="card-title">Water–health risk</div><div class="micro muted">4-week illness cases + water complaints + unsafe tests</div></div><div class="stat-value">62</div></div>
          ${progress(62, 'caution')}
          <div class="micro muted mt4">Slightly elevated. 3 households reported cloudy water this week.</div>
        </div>
        <div class="grid2">
          ${stat('Safe sources', '3 of 4', 'in your purok')}
          ${stat('Active advisories', '2', '1 emergency')}
        </div>
        <div class="card">
          <div class="card-title">What to watch for</div>
          <div class="tiny muted mt4">Seek care if anyone in the household has:</div>
          <div class="row wrap mt6">${chip('Diarrhoea')}${chip('Vomiting')}${chip('Fever')}${chip('Stomach pain')}${chip('Dehydration')}</div>
        </div>
        <div class="card">
          <div class="card-title">Prevention at home</div>
          <div class="list mt6">
            ${listRow('check', 'Boil drinking water', '1 minute rolling boil, or use purified water', '')}
            ${listRow('water', 'Clean storage containers', 'Cover and rinse weekly', '')}
            ${listRow('shield', 'Wash hands with soap', 'Before eating and after toilet', '')}
          </div>
        </div>
        <div class="grid2">${button('Find health center', 'primary block', { icon: 'map' })}${button('Read advisories', 'block', { icon: 'bell' })}</div>
        ${infoNote('Individual illness records are never shown to residents. This page uses anonymised purok totals only.')}
      `,
    }),
  },
  {
    id: 'resident-advisories',
    role: 'resident',
    title: 'Advisories / emergency mode',
    purpose: 'Surface urgent barangay notices, filters and an offline SMS fallback.',
    primary: 'Read an advisory',
    states: 'emergency mode; no advisories; expired; SMS fallback',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Advisories',
      active: 'alerts',
      body: `
        <div class="emergency">
          <div class="row between"><span class="badge danger">Emergency mode</span><span class="micro muted">2h ago</span></div>
          <div class="h2 mt6">Flood advisory: store safe water now</div>
          <div class="tiny muted mt4">Heavy rain is expected tonight. Fill clean containers, move them above flood level, and avoid wading in flood water.</div>
          <div class="row between mt8"><span class="link micro">Read full advisory →</span><span class="micro muted">Barangay hall open</span></div>
        </div>
        <div class="pill-row">${chip('All', true)}${chip('Emergency')}${chip('Water')}${chip('Health')}${chip('Outage')}</div>
        ${advisoryCard('Boil water before drinking', 'Purok 1 and 2 are under a precautionary boil-water notice until Friday.', 'Today 6:00 AM · Admin', 'danger')}
        ${advisoryCard('Purok 3 source cleared', 'The shallow well passed retesting. It is safe again for household use.', 'Yesterday 4:30 PM · BHW', 'safe')}
        ${advisoryCard('Scheduled maintenance', 'Purok 5 water supply will be interrupted from 1–3 PM on Saturday.', '2 days ago · Admin', 'caution')}
        ${smsCard('No data? Text the barangay hotline to request SMS advisories.')}
      `,
    }),
  },
  {
    id: 'resident-notifications',
    role: 'resident',
    title: 'Notification center',
    purpose: 'Read and manage advisories, ticket updates, outage alerts and test results in one place.',
    primary: 'Open notification action',
    states: 'all read; unread filter; empty; grouped by day; SMS fallback',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Notifications',
      active: 'alerts',
      body: `
        <div class="row between"><div><div class="h1">Notifications</div><div class="tiny muted">Advisories, ticket updates and barangay alerts.</div></div>${badge('3 unread', 'info')}</div>
        <div class="row between"><div class="pill-row">${chip('All', true)}${chip('Unread')}${chip('Advisory')}${chip('Ticket')}</div><span class="link micro">Mark all read</span></div>
        <div class="section-title">Today</div>
        <div class="card">
          <div class="list">
            ${listRow('bell', 'Flood advisory: store safe water now', 'Emergency · 2h ago', '<span class="badge danger">New</span>')}
            ${listRow('droplet', 'Your report is now in progress', 'WT-2026-000123 · 3h ago', '<span class="badge info">New</span>')}
            ${listRow('cloud', 'Outage ETA updated to 4:00 PM', 'Purok 1, 2, 3 · 5h ago', '<span class="badge info">New</span>')}
          </div>
        </div>
        <div class="section-title">Earlier</div>
        <div class="card">
          <div class="list">
            ${listRow('check', 'Mabini Deep Well passed retesting', 'Source update · Yesterday', badge('Read', ''))}
            ${listRow('health', 'Health watch: moderate risk in Purok 1', 'Weekly update · 2 days ago', badge('Read', ''))}
          </div>
        </div>
        ${smsCard('No data? Text the barangay hotline to ask for an SMS update.')}
      `,
    }),
  },
  {
    id: 'resident-profile',
    role: 'resident',
    title: 'Profile & settings',
    purpose: 'Manage identity, language, theme, notifications, sync, privacy and demo reset.',
    primary: 'Change a setting',
    states: 'saved toast; sync failed; reset confirmation; logout',
    device: 'mobile',
    body: () => mobileShell({
      title: 'Profile',
      active: 'profile',
      body: `
        <div class="row">
          <div class="avatar lg">JD</div>
          <div class="grow"><div class="h2">Juan dela Cruz</div><div class="micro muted">Resident · Purok 1 – Mabini</div><div class="micro muted">HH-P1-014 · 0917 000 0014</div></div>
          ${badge('Verified', 'safe')}
        </div>
        <div class="card">
          <div class="row between"><span class="tiny">Language</span><span class="link micro">English</span></div>
          <div class="divider"></div>
          <div class="row between"><span class="tiny">Theme</span><span class="link micro">Light</span></div>
          <div class="divider"></div>
          <div class="row between"><span class="tiny">Notifications</span><span class="link micro">On</span></div>
          <div class="divider"></div>
          <div class="row between"><span class="tiny">Offline &amp; sync</span><span class="link micro">2 pending →</span></div>
        </div>
        <div class="card">
          <div class="row between"><span class="tiny">Privacy notice</span>${ico('shield')}</div>
          <div class="divider"></div>
          <div class="row between"><span class="tiny">About WaterTrack</span><span class="micro muted">v0.2.0</span></div>
          <div class="divider"></div>
          <div class="row between"><span class="tiny">Reset demo data</span><span class="link micro">Restore seed</span></div>
        </div>
        ${button('Log out', 'block', { icon: 'logout' })}
        ${infoNote('Your data is stored on this device in demo mode. Reset demo data clears local rows and signs you out.')}
      `,
    }),
  }
);
})();
