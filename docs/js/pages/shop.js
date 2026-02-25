/* Shop Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'shop') return;

  let currentCategory = 'all';
  let balance = NOTEIFY.user.sandDollars;
  updateBalance();
  renderShopItems(NOTEIFY.shopItems);

  $$('.tab[data-category]').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab[data-category]').forEach(t => t.classList.remove('tab--active'));
      tab.classList.add('tab--active');
      currentCategory = tab.dataset.category;
      const items = currentCategory === 'all' ? NOTEIFY.shopItems : NOTEIFY.shopItems.filter(i => i.category === currentCategory);
      renderShopItems(items);
    });
  });

  function updateBalance() {
    const el = $('#shop-balance-amount');
    if (el) el.textContent = formatNumber(balance);
  }

  function renderShopItems(items) {
    const container = $('#shop-items');
    if (!container) return;
    container.innerHTML = items.map(item => {
      const canAfford = balance >= item.price;
      const iconColors = { 'power-ups': '#f59e0b', 'cosmetics': '#6366f1', 'quiz-packs': '#236477' };
      const bgColors = { 'power-ups': '#fef3c7', 'cosmetics': '#ede9fe', 'quiz-packs': '#dbeafe' };
      return `
        <div class="shop-card">
          <div class="shop-card__icon" style="background:${bgColors[item.category] || '#f3f4f6'}">
            <svg viewBox="0 0 24 24" fill="${iconColors[item.category] || '#6b7280'}"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          </div>
          <div class="shop-card__name">${item.name}</div>
          <div class="shop-card__desc">${item.desc}</div>
          <div class="shop-card__footer">
            <div class="shop-card__price">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#236477"/><text x="12" y="16.5" text-anchor="middle" fill="white" font-family="Poppins" font-size="11" font-weight="700">$</text></svg>
              ${item.price}
            </div>
            <button class="btn btn--primary btn--sm ${!canAfford ? 'btn--disabled' : ''}" onclick="purchaseItem(${item.id}, ${item.price}, '${item.name}')">Buy</button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.purchaseItem = function(id, price, name) {
    openModal({
      title: 'Confirm Purchase',
      body: `<p>Buy <strong>${name}</strong> for <strong>${price} Sand Dollars</strong>?</p>`,
      footer: `
        <button class="btn btn--ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn--primary" onclick="confirmPurchase(${price})">Confirm</button>
      `
    });
  };

  window.confirmPurchase = function(price) {
    balance -= price;
    updateBalance();
    closeModal();
    showToast('Purchase successful!');
    // Re-render to update affordability
    const items = currentCategory === 'all' ? NOTEIFY.shopItems : NOTEIFY.shopItems.filter(i => i.category === currentCategory);
    renderShopItems(items);
  };
});
