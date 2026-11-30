/* ==========================================================================
   WaterTrack Figma design generator · public & auth screens
   ========================================================================== */

(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : this;
  const WT = root.WT;
  const C = WT.C;

  WT.screens = WT.screens || [];

  WT.screens.push(
    {
      id: 'welcome',
      role: 'public',
      title: 'Welcome / onboarding',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const hero = WT.block(
              w,
              178,
              WT.circle(w / 2, 62, 46, { fill: C.waterSoft }) +
                `<g transform="translate(${w / 2 - 32},30)">${WT.brandMark(64).svg}</g>` +
                WT.text(w / 2, 142, 'Clean water.', {
                  size: 26,
                  weight: 800,
                  color: C.ink,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 170, 'Safer barangay.', {
                  size: 26,
                  weight: 800,
                  color: C.waterDark,
                  anchor: 'middle',
                })
            );
            const sub = WT.centeredText(
              'Report water problems, see advisories, and find safe sources in minutes.',
              { w, size: 10.5, color: C.muted, lh: 16 }
            );
            const features = WT.grid(
              [
                (cw) => WT.miniFeature('droplet', 'Pulse', 'One tap a day', cw),
                (cw) => WT.miniFeature('message', 'Report', 'Photo + location', cw),
                (cw) => WT.miniFeature('map', 'Find', 'Sources & stations', cw),
              ],
              w,
              3,
              8
            );
            return [
              hero,
              sub,
              features,
              WT.button('Get started', { w, icon: 'chevron' }),
              WT.button('I already have an account', { w, variant: 'secondary' }),
              WT.centeredRow(
                [WT.chip('English', true), WT.chip('Filipino'), WT.chip('Bisaya')],
                6,
                w
              ),
              WT.centeredText('By continuing you agree to the privacy notice (RA 10173).', {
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
      id: 'login',
      role: 'public',
      title: 'Log in',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const brand = WT.hstack(
              [
                WT.brandMark(36),
                WT.vstack(
                  [
                    WT.textBlock('WaterTrack', { w: 200, size: 13, weight: 800, color: C.ink, lh: 16 }),
                    WT.textBlock('Barangay San Isidro', { w: 200, size: 8, color: C.faint, lh: 11 }),
                  ],
                  1
                ),
              ],
              10,
              'center'
            );
            const remember = WT.rowBetween(
              WT.textBlock('Remember me', { w: 150, size: 9, color: C.muted, lh: 12 }),
              WT.textBlock('Forgot password?', { w: 120, size: 9, color: C.waterDark, lh: 12 }),
              w
            );
            const demoLabel = WT.centeredText('OR TRY A DEMO ACCOUNT', {
              w,
              size: 7.5,
              weight: 700,
              color: C.faint,
              letter: '0.08em',
            });
            const signup = WT.centeredRow(
              [
                WT.textBlock('New here?', { w: 48, size: 8.5, color: C.muted, lh: 11 }),
                WT.textBlock('Create an account', { w: 100, size: 8.5, weight: 700, color: C.waterDark, lh: 11 }),
              ],
              3,
              w
            );
            return [
              brand,
              WT.titleBlock('Welcome back', 'Log in to report water problems and see barangay advisories.', {
                w,
                size: 24,
              }),
              WT.field('Mobile number or email', '0917 000 0000', w, { icon: 'phone' }),
              WT.field('Password', '••••••••', w, { icon: 'shield' }),
              remember,
              WT.button('Log in', { w }),
              WT.button('Use OTP instead', { w, variant: 'secondary', icon: 'message' }),
              WT.divider(w),
              demoLabel,
              WT.centeredRow([WT.chip('Admin'), WT.chip('BHW'), WT.chip('Resident')], 6, w),
              signup,
            ];
          },
        }),
    },
    {
      id: 'register',
      role: 'public',
      title: 'Create account',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const head = WT.rowBetween(
              WT.titleBlock('Create account', null, { w: w - 80, size: 24 }),
              WT.badge('Step 1 of 2', 'info'),
              w
            );
            return [
              head,
              WT.textBlock('Residents can register now. BHW accounts need admin approval.', {
                w,
                size: 10,
                color: C.muted,
                lh: 15,
              }),
              WT.field('Full name', 'Juan dela Cruz', w, { icon: 'user' }),
              WT.field('Mobile number', '0917 000 0000', w, { icon: 'phone' }),
              WT.field('Email (optional)', 'juan@email.com', w, { icon: 'message' }),
              WT.field('Purok', 'Purok 1 – Mabini', w, { select: true }),
              WT.field('Household code (optional)', 'HH-P1-014', w),
              WT.field('Password', 'At least 8 characters', w, { icon: 'shield' }),
              WT.checkRow('I agree to the privacy notice and terms.', true, w),
              WT.button('Create account', { w }),
              WT.button('I already have an account', { w, variant: 'secondary' }),
            ];
          },
        }),
    },
    {
      id: 'otp',
      role: 'public',
      title: 'Verify OTP',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const resend = WT.rowBetween(
              WT.textBlock("Didn't get it?", { w: 120, size: 9, color: C.muted, lh: 12 }),
              WT.textBlock('Resend in 00:42', { w: 120, size: 9, weight: 700, color: C.waterDark, lh: 12 }),
              w
            );
            return [
              WT.titleBlock('Verify your number', null, { w, size: 24 }),
              WT.textBlock('We sent a 6-digit code to', { w, size: 10, color: C.muted, lh: 15 }),
              WT.textBlock('0917 000 0000', { w, size: 11, weight: 800, color: C.ink, lh: 15 }),
              WT.otpRow(w),
              resend,
              WT.button('Verify', { w }),
              WT.button('Change number', { w, variant: 'secondary' }),
              WT.notice('Demo mode: use 123456. The code is shown on screen, not sent by SMS.', 'info', w),
              WT.centeredText('Keep this code private. Barangay staff will never ask for it.', {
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
      id: 'pending',
      role: 'public',
      title: 'Pending approval',
      device: 'mobile',
      render: () =>
        WT.authShell({
          body: (w) => {
            const hero = WT.block(
              w,
              170,
              WT.circle(w / 2, 46, 34, { fill: C.amberSoft }) +
                WT.icon('clock', w / 2 - 18, 28, 36, C.amber, 1.7) +
                WT.text(w / 2, 106, 'Waiting for approval', {
                  size: 20,
                  weight: 800,
                  color: C.ink,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 128, 'Your BHW account is pending.', {
                  size: 10,
                  weight: 500,
                  color: C.muted,
                  anchor: 'middle',
                }) +
                WT.text(w / 2, 144, 'The admin will review it in 1–2 working days.', {
                  size: 9,
                  weight: 400,
                  color: C.faint,
                  anchor: 'middle',
                })
            );
            const steps = WT.listCard(
              [
                {
                  icon: 'check',
                  title: 'Account created',
                  meta: 'Mobile number verified',
                  right: 'Done',
                  tone: 'safe',
                },
                {
                  icon: 'clock',
                  title: 'Admin review',
                  meta: 'Barangay San Isidro',
                  right: 'In progress',
                  tone: 'caution',
                },
                {
                  icon: 'user',
                  title: 'Start field work',
                  meta: 'You will be notified',
                  right: 'Waiting',
                  tone: 'neutral',
                },
              ],
              w
            );
            return [
              hero,
              steps,
              WT.button('Back to login', { w }),
              WT.button('Call barangay hall', { w, variant: 'secondary', icon: 'phone' }),
              WT.notice('You can close the app. We will notify you when the account is approved.', 'info', w),
            ];
          },
        }),
    }
  );
})();
