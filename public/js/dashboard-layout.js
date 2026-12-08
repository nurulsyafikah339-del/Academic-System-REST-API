(function (window) {
  const ICONS = {
    dashboard:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    mahasiswa:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"/></svg>',
    dosen:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    profil:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>',
    home:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/></svg>',
    logout:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  };

  function initDashboardShell(activeKey, pageTitle) {
    if (!AcademicAPI.getToken()) {
      window.location.href = '/login';
      return null;
    }

    const user = AcademicAPI.getUser();
    const sidebarMount = document.getElementById('sidebar-mount');
    const topbarMount = document.getElementById('topbar-mount');

    if (sidebarMount) {
      const links = [
        { key: 'dashboard', label: 'Dashboard', href: '/dashboard' },
        {
          key: 'mahasiswa',
          label: 'Data Mahasiswa',
          href: '/dashboard/mahasiswa',
        },
        { key: 'dosen', label: 'Data Dosen', href: '/dashboard/dosen' },
        { key: 'profil', label: 'Profil', href: '/dashboard/profil' },
      ];

      const navHtml = links
        .map(
          (item) =>
            `<a href="${item.href}" class="sidebar-link ${
              item.key === activeKey ? 'active' : ''
            }">${ICONS[item.key]}<span>${item.label}</span></a>`,
        )
        .join('');

      sidebarMount.innerHTML = `
        <aside class="sidebar" id="app-sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo">SI</div>
            <div>
              <div class="sidebar-title">Sistem Akademik</div>
              <div class="sidebar-sub">Panel Administrasi</div>
            </div>
          </div>
          <nav class="sidebar-nav">
            <div class="sidebar-section-label">Menu Utama</div>
            ${navHtml}
          </nav>
          <div class="sidebar-footer">
            <a href="/" class="sidebar-link">${ICONS.home}<span>Beranda</span></a>
            <button type="button" class="sidebar-btn" id="logout-btn">${ICONS.logout}<span>Logout</span></button>
          </div>
        </aside>
      `;

      document
        .getElementById('logout-btn')
        .addEventListener('click', () => AcademicAPI.logout());
    }

    if (topbarMount) {
      topbarMount.innerHTML = `
        <header class="main-topbar">
          <div class="main-topbar-left">
            <button type="button" class="menu-toggle" id="sidebar-toggle">Menu</button>
            <h1 class="page-title">${AcademicAPI.escapeHtml(pageTitle)}</h1>
          </div>
          <div class="user-pill">
            <span>Login sebagai</span>
            <strong id="topbar-user-name">${AcademicAPI.escapeHtml(
              user ? user.name : 'Admin',
            )}</strong>
          </div>
        </header>
      `;

      const toggleBtn = document.getElementById('sidebar-toggle');
      const sidebarEl = document.getElementById('app-sidebar');
      if (toggleBtn && sidebarEl) {
        toggleBtn.addEventListener('click', () => {
          sidebarEl.classList.toggle('open');
        });
      }
    }

    return user;
  }

  function showAlert(id, message, type) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!message) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.className = `alert ${type === 'success' ? 'alert-success' : 'alert-error'}`;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  window.DashboardShell = {
    init: initDashboardShell,
    showAlert,
  };
})(window);
