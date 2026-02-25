/* Badges Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'badges') return;

  let currentFilter = 'all';
  renderBadges(NOTEIFY.badges);

  $$('.tab[data-filter]').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab[data-filter]').forEach(t => t.classList.remove('tab--active'));
      tab.classList.add('tab--active');
      currentFilter = tab.dataset.filter;
      let filtered = NOTEIFY.badges;
      if (currentFilter === 'unlocked') filtered = filtered.filter(b => b.unlocked);
      if (currentFilter === 'locked') filtered = filtered.filter(b => !b.unlocked);
      renderBadges(filtered);
    });
  });
});

function renderBadges(badges) {
  const grid = $('#badges-grid');
  if (!grid) return;

  const unlocked = NOTEIFY.badges.filter(b => b.unlocked).length;
  const total = NOTEIFY.badges.length;
  const progressEl = $('#badges-progress');
  if (progressEl) progressEl.textContent = `${unlocked} of ${total} unlocked`;

  grid.innerHTML = badges.map(b => {
    const bgColor = b.unlocked ? b.color + '20' : '#f3f4f6';
    const iconColor = b.unlocked ? b.color : '#9ca3af';
    const pct = b.target ? Math.round((b.progress / b.target) * 100) : 0;
    return `
      <div class="badge-card badge-card--${b.unlocked ? 'unlocked' : 'locked'}" onclick="showBadgeDetail('${b.id}')">
        <div class="badge-card__icon" style="background:${bgColor}">
          ${getBadgeIcon(b.icon, iconColor)}
        </div>
        <div class="badge-card__name">${b.name}</div>
        <div class="badge-card__desc">${b.desc}</div>
        ${b.unlocked ? `<div class="badge-card__date">Earned ${formatDate(b.earnedDate)}</div>` : ''}
        ${!b.unlocked && b.target ? `
          <div class="badge-card__progress-row">
            <div class="progress progress--sm"><div class="progress__bar" style="width:${pct}%"></div></div>
            <div class="badge-card__progress-text">${b.progress}/${b.target}</div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
  animateListItems('.badge-card', 60);
}

function getBadgeIcon(type, color) {
  const icons = {
    flame: `<svg viewBox="0 0 24 24" fill="${color}"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/></svg>`,
    coins: `<svg viewBox="0 0 24 24" fill="${color}"><circle cx="12" cy="12" r="10"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="${color}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="${color}"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="${color}"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="${color}"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    party: `<svg viewBox="0 0 24 24" fill="${color}"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`,
    people: `<svg viewBox="0 0 24 24" fill="${color}"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
  };
  return icons[type] || icons.star;
}

function showBadgeDetail(id) {
  const b = NOTEIFY.badges.find(x => x.id === id);
  if (!b) return;
  openModal({
    title: b.name,
    body: `
      <div style="text-align:center">
        <div style="width:100px;height:100px;border-radius:50%;background:${b.color}20;display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4)">${getBadgeIcon(b.icon, b.color)}</div>
        <p style="color:var(--color-muted);margin-bottom:var(--space-4)">${b.desc}</p>
        ${b.unlocked ? `<p style="color:var(--color-teal);font-weight:600">Earned on ${formatDate(b.earnedDate)}</p>` : `<p style="color:var(--color-muted)">Progress: ${b.progress || 0}/${b.target || 1}</p>`}
      </div>
    `
  });
}
