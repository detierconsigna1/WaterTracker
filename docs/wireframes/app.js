/* ==========================================================================
   WaterTrack · wireframe board renderer
   ========================================================================== */

(function () {
  const board = document.getElementById('board');
  const modal = document.getElementById('modal');
  const modalCard = document.getElementById('modal-card');
  const countTarget = document.getElementById('screen-count');

  const state = {
    role: 'all',
    device: 'all',
    annotations: true,
  };

  const roleMeta = new Map(WT.roles.map((role) => [role.id, role]));

  function frameHtml(screen, index) {
    const number = String(index + 1).padStart(2, '0');
    const size = screen.device === 'desktop' ? '1440 × 900 spec' : '390 × 844';
    return `<article class="frame ${screen.device === 'desktop' ? 'is-desktop' : ''}" data-role="${screen.role}" data-device="${screen.device}" id="frame-${screen.id}">
      <div class="frame-head">
        <div class="frame-index">${number}</div>
        <div class="grow">
          <h3>${screen.title}</h3>
          <p>${screen.purpose}</p>
        </div>
        <div class="frame-meta">
          <span class="frame-size">${size}</span>
          <button class="frame-focus" data-focus="${screen.id}">Focus</button>
        </div>
      </div>
      <div class="device ${screen.device}">
        ${screen.body()}
      </div>
      <div class="frame-notes">
        <div><b>Primary action</b>${screen.primary}</div>
        <div><b>Key states</b>${screen.states}</div>
      </div>
    </article>`;
  }

  function render() {
    if (countTarget) countTarget.textContent = `${WT.screens.length} screens`;
    board.innerHTML = WT.roles.map((role) => {
      const screens = WT.screens
        .map((screen, index) => ({ screen, index }))
        .filter(({ screen }) => screen.role === role.id);
      if (!screens.length) return '';
      return `<section class="role-section" data-section-role="${role.id}">
        <div class="role-section-head">
          <div>
            <h2>${role.label}</h2>
            <p>${role.desc}</p>
          </div>
          <span class="role-count">${screens.length} screens</span>
        </div>
        <div class="frames">
          ${screens.map(({ screen, index }) => frameHtml(screen, index)).join('')}
        </div>
      </section>`;
    }).join('');
    applyFilters();
  }

  function applyFilters() {
    document.querySelectorAll('.frame').forEach((frame) => {
      const roleMatch = state.role === 'all' || frame.dataset.role === state.role;
      const deviceMatch = state.device === 'all' || frame.dataset.device === state.device;
      frame.hidden = !(roleMatch && deviceMatch);
    });
    document.querySelectorAll('.role-section').forEach((section) => {
      const visible = Array.from(section.querySelectorAll('.frame')).some((frame) => !frame.hidden);
      section.hidden = !visible;
    });
  }

  function setRole(role) {
    state.role = role;
    document.querySelectorAll('[data-role-filter]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.roleFilter === role);
    });
    applyFilters();
  }

  function setDevice(device) {
    state.device = device;
    document.querySelectorAll('[data-device-filter]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.deviceFilter === device);
    });
    applyFilters();
  }

  function openFocus(id) {
    const screen = WT.screens.find((item) => item.id === id);
    if (!screen) return;
    const role = roleMeta.get(screen.role);
    modalCard.innerHTML = `
      <button class="modal-close" data-close-modal aria-label="Close">${WT.ico('x')}</button>
      <div style="padding-right:34px;margin-bottom:12px">
        <div class="micro" style="font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:var(--faint)">${role ? role.label : screen.role}</div>
        <div class="h2" style="margin-top:3px">${screen.title}</div>
        <div class="tiny muted" style="margin-top:2px">${screen.purpose}</div>
        <div class="frame-notes" style="display:grid;margin-top:8px">
          <div><b>Primary action</b>${screen.primary}</div>
          <div><b>Key states</b>${screen.states}</div>
        </div>
      </div>
      <div class="device ${screen.device}">${screen.body()}</div>
    `;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeFocus() {
    modal.classList.remove('is-open');
    modalCard.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (event) => {
    const roleButton = event.target.closest('[data-role-filter]');
    if (roleButton) {
      setRole(roleButton.dataset.roleFilter);
      return;
    }
    const deviceButton = event.target.closest('[data-device-filter]');
    if (deviceButton) {
      setDevice(deviceButton.dataset.deviceFilter);
      return;
    }
    const focusButton = event.target.closest('[data-focus]');
    if (focusButton) {
      openFocus(focusButton.dataset.focus);
      return;
    }
    if (event.target.closest('[data-close-modal]') || event.target === modal) {
      closeFocus();
    }
  });

  document.getElementById('annotations-toggle')?.addEventListener('click', (event) => {
    state.annotations = !state.annotations;
    document.body.classList.toggle('annotations-off', !state.annotations);
    event.currentTarget.textContent = state.annotations ? 'Hide notes' : 'Show notes';
    event.currentTarget.setAttribute('aria-pressed', String(state.annotations));
  });

  document.getElementById('print-board')?.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeFocus();
  });

  render();
})();
