/* ============================================
   MODAL SYSTEM
   ============================================ */

let previousFocusElement = null;

function openModal(options = {}) {
  const overlay = $('#modal-overlay');
  const modalContent = $('#modal-content');
  if (!overlay || !modalContent) return;

  previousFocusElement = document.activeElement;

  let html = '';

  if (options.title) {
    html += `
      <div class="modal__header">
        <h3 class="modal__title">${options.title}</h3>
        <button class="modal__close" aria-label="Close modal" onclick="closeModal()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>`;
  }

  if (options.body) {
    html += `<div class="modal__body">${options.body}</div>`;
  }

  if (options.footer) {
    html += `<div class="modal__footer">${options.footer}</div>`;
  }

  modalContent.innerHTML = html;
  overlay.classList.add('modal-overlay--visible');
  overlay.hidden = false;
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Focus the close button
  const closeBtn = overlay.querySelector('.modal__close');
  if (closeBtn) closeBtn.focus();

  // Focus trap
  overlay.addEventListener('keydown', trapFocus);
}

function closeModal() {
  const overlay = $('#modal-overlay');
  if (!overlay) return;

  overlay.classList.remove('modal-overlay--visible');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  overlay.removeEventListener('keydown', trapFocus);

  // Restore focus
  if (previousFocusElement) {
    previousFocusElement.focus();
    previousFocusElement = null;
  }

  // Clean up after transition
  setTimeout(() => {
    overlay.hidden = true;
    const content = $('#modal-content');
    if (content) content.innerHTML = '';
  }, 300);
}

function trapFocus(e) {
  if (e.key !== 'Tab') return;

  const modal = $('#modal-overlay .modal');
  if (!modal) return;

  const focusable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

// Close on overlay click
document.addEventListener('click', (e) => {
  const overlay = $('#modal-overlay');
  if (overlay && e.target === overlay) {
    closeModal();
  }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const overlay = $('#modal-overlay');
    if (overlay && overlay.classList.contains('modal-overlay--visible')) {
      closeModal();
    }
  }
});
