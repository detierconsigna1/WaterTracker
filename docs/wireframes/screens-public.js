/* ==========================================================================
   Public & authentication screens
   ========================================================================== */

(function () {
const { authShell, button, field, chip, badge, ico, miniFeature, checkRow, infoNote } = WT;

WT.screens.push(
  {
    id: 'welcome',
    role: 'public',
    title: 'Welcome / onboarding',
    purpose: 'Explain the value in one screen and route new and returning users.',
    primary: 'Get started → Register',
    states: 'first launch; signed-in redirect; language switch',
    device: 'mobile',
    body: () => authShell(`
      <div class="hero-mark">W</div>
      <div class="h1 center" style="margin-top:4px">Clean water.<br/>Safer barangay.</div>
      <p class="muted center" style="font-size:11px;margin:0">Report water problems, see advisories, and find safe sources in minutes.</p>
      <div class="grid3">
        ${miniFeature('droplet', 'Pulse', 'One tap a day')}
        ${miniFeature('message', 'Report', 'Photo + location')}
        ${miniFeature('map', 'Find', 'Sources & stations')}
      </div>
      ${button('Get started', 'primary block', { icon: 'chevron' })}
      ${button('I already have an account', 'block')}
      <div class="row" style="justify-content:center">${chip('English', true)}${chip('Filipino')}${chip('Bisaya')}</div>
      <div class="tiny muted center">By continuing you agree to the privacy notice (RA 10173).</div>
    `),
  },
  {
    id: 'login',
    role: 'public',
    title: 'Log in',
    purpose: 'Fast sign-in for residents, BHWs and admins, with OTP and demo shortcuts.',
    primary: 'Log in',
    states: 'loading; invalid credentials; account pending; offline',
    device: 'mobile',
    body: () => authShell(`
      <div class="brand-row"><div class="brand-mark">W</div><div><div class="strong">WaterTrack</div><div class="tiny muted">Barangay San Isidro</div></div></div>
      <div class="h1">Welcome back</div>
      <p class="muted" style="font-size:11px;margin:0">Log in to report water problems and see barangay advisories.</p>
      ${field('Mobile number or email', '0917 000 0000', { icon: 'phone' })}
      ${field('Password', '••••••••', { icon: 'shield' })}
      <div class="row between tiny"><span class="muted">Remember me</span><span class="link">Forgot password?</span></div>
      ${button('Log in', 'primary block')}
      ${button('Use OTP instead', 'block', { icon: 'message' })}
      <div class="divider"></div>
      <div class="micro muted center">OR TRY A DEMO ACCOUNT</div>
      <div class="row" style="justify-content:center">${chip('Admin')}${chip('BHW')}${chip('Resident')}</div>
      <div class="tiny muted center">New here? <span class="link">Create an account</span></div>
    `),
  },
  {
    id: 'register',
    role: 'public',
    title: 'Create account',
    purpose: 'Collect the minimum profile needed to place a resident in a purok and household.',
    primary: 'Create account → OTP',
    states: 'validation errors; duplicate mobile; pending staff approval',
    device: 'mobile',
    body: () => authShell(`
      <div class="row between"><div class="h1">Create account</div>${badge('Step 1 of 2', 'info')}</div>
      <p class="muted" style="font-size:11px;margin:0">Residents can register now. BHW accounts need admin approval.</p>
      ${field('Full name', 'Juan dela Cruz', { icon: 'user' })}
      ${field('Mobile number', '0917 000 0000', { icon: 'phone' })}
      ${field('Email (optional)', 'juan@email.com', { icon: 'message' })}
      ${field('Purok', 'Purok 1 – Mabini', { select: true })}
      ${field('Household code (optional)', 'HH-P1-014')}
      ${field('Password', 'At least 8 characters', { icon: 'shield' })}
      ${checkRow('I agree to the privacy notice and terms.', true)}
      ${button('Create account', 'primary block')}
      ${button('I already have an account', 'block')}
    `),
  },
  {
    id: 'otp',
    role: 'public',
    title: 'Verify OTP',
    purpose: 'Confirm the mobile number before granting a session.',
    primary: 'Verify',
    states: 'wrong code; expired; resend timer; demo hint',
    device: 'mobile',
    body: () => authShell(`
      <div class="h1">Verify your number</div>
      <p class="muted" style="font-size:11px;margin:0">We sent a 6-digit code to <b>0917 000 0000</b>.</p>
      <div class="otp-row">${[1, 2, 3, 4, 5, 6].map((n) => `<div class="otp-box is-filled">${n}</div>`).join('')}</div>
      <div class="row between tiny"><span class="muted">Didn't get it?</span><span class="link">Resend in 00:42</span></div>
      ${button('Verify', 'primary block')}
      ${button('Change number', 'block')}
      ${infoNote('Demo mode: use <b>123456</b>. The code is shown on screen, not sent by SMS.')}
    `),
  },
  {
    id: 'pending',
    role: 'public',
    title: 'Pending approval',
    purpose: 'Set expectations for BHW accounts that need admin review.',
    primary: 'Back to login',
    states: 'pending; approved redirect; rejected/suspended message',
    device: 'mobile',
    body: () => authShell(`
      <div class="empty" style="border:0;background:transparent;padding:16px 8px">
        ${ico('clock', 'lg')}
        <b style="font-size:18px;margin-top:6px">Waiting for approval</b>
        <span>Your BHW account is pending. The barangay admin will review it within 1–2 working days.</span>
      </div>
      <div class="card soft">
        <div class="tiny"><b>1.</b> Account created ✓</div>
        <div class="tiny mt6"><b>2.</b> Admin review <span class="badge info">In progress</span></div>
        <div class="tiny mt6"><b>3.</b> Start field work</div>
      </div>
      ${button('Back to login', 'primary block')}
      ${button('Call barangay hall', 'block', { icon: 'phone' })}
      ${infoNote('You can close the app. We will notify you when the account is approved.')}
    `),
  }
);
})();
