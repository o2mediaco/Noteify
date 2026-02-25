/* ============================================
   PRICING PAGE
   ============================================ */

(function () {
  'use strict';

  const tiers = NOTEIFY.subscriptionTiers;
  let isYearly = false;

  function init() {
    renderCards();
    renderComparisonTable();
    renderFAQ();
    setupToggle();
  }

  /* === Render Pricing Cards === */
  function renderCards() {
    const grid = document.getElementById('pricing-grid');
    if (!grid) return;

    grid.innerHTML = tiers.map(tier => {
      const price = isYearly ? tier.yearlyPrice : tier.monthlyPrice;
      const period = tier.monthlyPrice === 0 ? '' : isYearly ? '/year' : '/mo';
      const isPopular = tier.popular;
      const isCurrent = tier.current;

      let ctaClass = 'pricing-card__cta--secondary';
      let ctaText = 'Get Started';
      if (isPopular) {
        ctaClass = 'pricing-card__cta--primary';
        ctaText = 'Upgrade Now';
      }
      if (isCurrent) {
        ctaClass = 'pricing-card__cta--current';
        ctaText = 'Current Plan';
      }
      if (!isCurrent && !isPopular && tier.monthlyPrice > 0) {
        ctaText = 'Upgrade';
      }

      const yearlyNote = isYearly && tier.monthlyPrice > 0
        ? `$${tier.monthlyPrice.toFixed(2)}/mo billed annually`
        : '';

      const cardClass = [
        'pricing-card',
        isPopular ? 'pricing-card--popular' : '',
        isCurrent ? 'pricing-card--current' : ''
      ].filter(Boolean).join(' ');

      return `
        <div class="${cardClass}" data-tier="${tier.id}">
          ${isPopular ? '<div class="pricing-card__popular-badge">Most Popular</div>' : ''}
          <div class="pricing-card__header">
            <div class="pricing-card__name">${tier.name}</div>
            <div class="pricing-card__tagline">${tier.tagline}</div>
            <div class="pricing-card__price">
              ${tier.monthlyPrice > 0 ? '<span class="pricing-card__currency">$</span>' : ''}
              <span class="pricing-card__amount">${tier.monthlyPrice === 0 ? 'Free' : price.toFixed(2)}</span>
              ${period ? `<span class="pricing-card__period">${period}</span>` : ''}
            </div>
            <div class="pricing-card__yearly-note">${yearlyNote}</div>
          </div>
          <ul class="pricing-card__features">
            ${tier.features.map(f => `
              <li class="pricing-card__feature pricing-card__feature--${f.included ? 'included' : 'excluded'}">
                <span class="pricing-card__feature-icon">
                  ${f.included
                    ? '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>'
                    : '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>'
                  }
                </span>
                <span class="pricing-card__feature-text">${f.text}</span>
              </li>
            `).join('')}
          </ul>
          <button class="pricing-card__cta ${ctaClass}" ${isCurrent ? 'disabled' : ''}>
            ${ctaText}
          </button>
        </div>
      `;
    }).join('');

    // Attach CTA click handlers
    grid.querySelectorAll('.pricing-card__cta:not([disabled])').forEach(btn => {
      btn.addEventListener('click', handleUpgrade);
    });
  }

  /* === Billing Toggle === */
  function setupToggle() {
    const toggle = document.getElementById('pricing-toggle');
    const monthlyLabel = document.getElementById('toggle-monthly');
    const yearlyLabel = document.getElementById('toggle-yearly');

    if (!toggle) return;

    toggle.addEventListener('click', () => {
      isYearly = !isYearly;
      toggle.classList.toggle('pricing-toggle__switch--active', isYearly);
      monthlyLabel.classList.toggle('pricing-toggle__label--active', !isYearly);
      yearlyLabel.classList.toggle('pricing-toggle__label--active', isYearly);
      renderCards();
    });
  }

  /* === Comparison Table === */
  function renderComparisonTable() {
    const container = document.getElementById('pricing-compare');
    if (!container) return;

    // Collect all unique feature texts (use premium as the master list)
    const premiumTier = tiers.find(t => t.id === 'premium');
    const allFeatures = premiumTier.features.map(f => f.text);

    const checkSVG = '<span class="pricing-table__check"><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg></span>';
    const crossSVG = '<span class="pricing-table__cross"><svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></span>';

    const rows = allFeatures.map(featureText => {
      const cols = tiers.map(tier => {
        const feature = tier.features.find(f => f.text === featureText);
        if (!feature) {
          // Feature doesn't match exactly — check for related ones
          const related = tier.features.find(f =>
            f.text.toLowerCase().includes(featureText.split(' ')[0].toLowerCase())
          );
          if (related && related.included) {
            return `<td>${related.text}</td>`;
          }
          return `<td>${crossSVG}</td>`;
        }
        return `<td>${feature.included ? checkSVG : crossSVG}</td>`;
      }).join('');

      return `<tr><td>${featureText}</td>${cols}</tr>`;
    }).join('');

    container.innerHTML = `
      <h2 class="pricing-compare__title">Feature Comparison</h2>
      <table class="pricing-table">
        <thead>
          <tr>
            <th>Feature</th>
            ${tiers.map(t => `<th>${t.name}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;
  }

  /* === FAQ === */
  function renderFAQ() {
    const container = document.getElementById('pricing-faq');
    if (!container) return;

    const faqs = [
      { q: 'Can I switch plans anytime?', a: 'Yes! You can upgrade or downgrade your plan at any time. When upgrading, you\'ll be charged a prorated amount. When downgrading, the change takes effect at the end of your current billing period.' },
      { q: 'Is there a free trial for premium?', a: 'New users get a 7-day free trial of Premium when they sign up. You won\'t be charged until the trial ends, and you can cancel anytime.' },
      { q: 'What payment methods do you accept?', a: 'We accept all major credit and debit cards (Visa, Mastercard, American Express), as well as Apple Pay and Google Pay.' },
      { q: 'Can I get a refund?', a: 'If you\'re not satisfied within the first 14 days of a paid subscription, we\'ll give you a full refund — no questions asked.' }
    ];

    container.innerHTML = `
      <h2 class="pricing-faq__title">Frequently Asked Questions</h2>
      ${faqs.map((faq, i) => `
        <div class="pricing-faq__item" data-faq="${i}">
          <button class="pricing-faq__question" aria-expanded="false">
            <span>${faq.q}</span>
            <span class="pricing-faq__chevron">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </span>
          </button>
          <div class="pricing-faq__answer">
            <p>${faq.a}</p>
          </div>
        </div>
      `).join('')}
    `;

    // FAQ accordion
    container.querySelectorAll('.pricing-faq__question').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.pricing-faq__item');
        const isOpen = item.classList.contains('pricing-faq__item--open');

        // Close all
        container.querySelectorAll('.pricing-faq__item--open').forEach(el => {
          el.classList.remove('pricing-faq__item--open');
          el.querySelector('.pricing-faq__question').setAttribute('aria-expanded', 'false');
        });

        // Toggle current
        if (!isOpen) {
          item.classList.add('pricing-faq__item--open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* === Upgrade Handler === */
  function handleUpgrade(e) {
    const card = e.target.closest('.pricing-card');
    const tierId = card.dataset.tier;
    const tier = tiers.find(t => t.id === tierId);
    if (!tier) return;

    const price = isYearly ? tier.yearlyPrice : tier.monthlyPrice;
    const period = isYearly ? 'year' : 'month';

    // Show confirmation modal
    if (typeof openModal === 'function') {
      openModal(`
        <div class="modal__header">
          <h3 class="modal__title">Upgrade to ${tier.name}</h3>
          <button class="modal__close" onclick="closeModal()" aria-label="Close">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal__body">
          <p style="margin-bottom: var(--space-3);">You're about to upgrade to <strong>${tier.name}</strong> for <strong>$${price.toFixed(2)}/${period}</strong>.</p>
          <p style="color: var(--color-muted); font-size: var(--fs-sm);">${tier.tagline}</p>
        </div>
        <div class="modal__footer">
          <button class="btn btn--ghost" onclick="closeModal()">Cancel</button>
          <button class="btn btn--primary" onclick="document.dispatchEvent(new CustomEvent('confirmUpgrade', { detail: '${tier.id}' }))">Confirm Upgrade</button>
        </div>
      `);
    }
  }

  // Listen for upgrade confirmation
  document.addEventListener('confirmUpgrade', (e) => {
    const tierId = e.detail;
    const tier = tiers.find(t => t.id === tierId);
    if (typeof closeModal === 'function') closeModal();
    if (typeof showToast === 'function') {
      showToast(`Upgraded to ${tier.name}! Welcome aboard.`);
    }
  });

  // Init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
