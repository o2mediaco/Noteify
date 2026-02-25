/* ============================================
   NAVIGATION — Sidebar, Bottom Nav, More
   ============================================ */

function initNavigation() {
  const currentPage = getCurrentPage();

  // Highlight active sidebar link
  $$('.sidebar__link[href]').forEach(link => {
    const href = link.getAttribute('href');
    const linkPage = href.replace('.html', '').replace('index', 'index');
    const isActive = (currentPage === 'index' && href === 'index.html') ||
                     (href && linkPage === currentPage);
    link.classList.toggle('sidebar__link--active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
  });

  // Highlight active bottom nav link
  $$('.bottom-nav__item[href]').forEach(link => {
    const href = link.getAttribute('href');
    const linkPage = href.replace('.html', '').replace('index', 'index');
    const isActive = (currentPage === 'index' && href === 'index.html') ||
                     (href && linkPage === currentPage);
    link.classList.toggle('bottom-nav__item--active', isActive);
  });

  // If current page is in "More" submenu, expand it
  const morePages = ['shop', 'notes', 'calendar'];
  if (morePages.includes(currentPage)) {
    const moreDropdown = $('#sidebar-more-dropdown');
    const moreToggle = $('#sidebar-more-toggle');
    if (moreDropdown) {
      moreDropdown.hidden = false;
      if (moreToggle) moreToggle.setAttribute('aria-expanded', 'true');
    }
  }

  // More toggle (sidebar)
  const moreToggle = $('#sidebar-more-toggle');
  if (moreToggle) {
    moreToggle.addEventListener('click', () => {
      const dropdown = $('#sidebar-more-dropdown');
      const isExpanded = moreToggle.getAttribute('aria-expanded') === 'true';
      moreToggle.setAttribute('aria-expanded', !isExpanded);
      dropdown.hidden = isExpanded;
    });
  }

  // Hamburger menu (mobile)
  const hamburger = $('#hamburger');
  const sidebar = $('#sidebar');
  const sidebarOverlay = $('#sidebar-overlay');

  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar--open');
      if (sidebarOverlay) sidebarOverlay.classList.toggle('sidebar-overlay--visible');
      document.body.style.overflow = sidebar.classList.contains('sidebar--open') ? 'hidden' : '';
    });
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', () => {
      sidebar.classList.remove('sidebar--open');
      sidebarOverlay.classList.remove('sidebar-overlay--visible');
      document.body.style.overflow = '';
    });
  }

  // Bottom nav "More" button
  const moreBtn = $('#bottom-nav-more');
  const morePanel = $('#more-panel');

  if (moreBtn && morePanel) {
    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = morePanel.classList.contains('more-panel--open');
      morePanel.classList.toggle('more-panel--open');
      moreBtn.setAttribute('aria-expanded', !isOpen);
    });

    // Close more panel on outside click
    document.addEventListener('click', (e) => {
      if (morePanel.classList.contains('more-panel--open') &&
          !morePanel.contains(e.target) &&
          !moreBtn.contains(e.target)) {
        morePanel.classList.remove('more-panel--open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Update header stats
  const headerXP = $('#header-xp');
  const headerSD = $('#header-sand-dollars');
  if (headerXP) headerXP.textContent = formatNumber(NOTEIFY.user.xp);
  if (headerSD) headerSD.textContent = formatNumber(NOTEIFY.user.sandDollars);
}
