/* ============================================
   SCROLL ANIMATIONS & DYNAMIC EFFECTS
   ============================================ */

// Intersection Observer for scroll-triggered animations
function initScrollAnimations() {
  const elements = $$('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-on-scroll--visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

// Animate progress bars when they come into view
function initProgressBarAnimations() {
  const bars = $$('.progress__bar[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.dataset.width;
        requestAnimationFrame(() => {
          bar.style.width = width + '%';
        });
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.1 });

  bars.forEach(bar => {
    bar.style.width = '0%';
    observer.observe(bar);
  });
}

// Toast notification system
function showToast(message, type = 'success', duration = 3500) {
  const container = $('#toast-container');
  if (!container) return;

  const toast = createElement('div', {
    className: `toast toast--${type}`,
    innerHTML: `<span class="toast__message">${message}</span>`
  });

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast--exiting');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

// Staggered entrance animation for lists
function animateListItems(selector, delayIncrement = 50) {
  const items = $$(selector);
  items.forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(15px)';
    setTimeout(() => {
      item.style.transition = `opacity 0.3s ease, transform 0.3s ease`;
      item.style.opacity = '1';
      item.style.transform = 'translateY(0)';
    }, i * delayIncrement);
  });
}
