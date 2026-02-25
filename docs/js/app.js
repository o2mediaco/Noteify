/* ============================================
   APP INITIALIZATION
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize shared systems
  initNavigation();
  initScrollAnimations();
  initProgressBarAnimations();

  // Remove page loading state
  document.body.classList.remove('page-loading');
  document.body.classList.add('page-loaded');
});
