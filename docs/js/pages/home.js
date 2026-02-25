/* ============================================
   HOME PAGE — Dynamic Content & Interactions
   ============================================ */

function initHomePage() {
  renderQuests();
  renderStreak();
  renderRecentActivity();
  updateWelcomeGreeting();

  // Stagger quest card entrance
  setTimeout(() => animateListItems('.quest-card', 80), 300);
}

function updateWelcomeGreeting() {
  const greetingEl = $('#welcome-greeting');
  if (greetingEl) {
    greetingEl.textContent = getGreeting();
  }
}

function renderQuests() {
  const container = $('#quests-list');
  if (!container) return;

  container.innerHTML = NOTEIFY.quests.map(quest => {
    const pct = Math.round((quest.progress / quest.target) * 100);
    const isComplete = quest.completed || quest.progress >= quest.target;
    const rewardClass = quest.rewardType === 'xp' ? 'quest-card__reward--xp' : 'quest-card__reward--sand-dollars';
    const rewardIcon = quest.rewardType === 'xp'
      ? `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="10" font-weight="bold">$</text></svg>`;

    const questIcon = getQuestIcon(quest.icon, isComplete);

    return `
      <div class="quest-card ${isComplete ? 'quest-card--completed' : ''}" data-quest-id="${quest.id}">
        <div class="quest-card__icon">${questIcon}</div>
        <div class="quest-card__info">
          <div class="quest-card__title">${quest.title}</div>
          ${!isComplete ? `
            <div class="quest-card__progress-row">
              <div class="progress progress--sm">
                <div class="progress__bar" data-width="${pct}" style="width: 0%"></div>
              </div>
              <span class="quest-card__progress-text">${quest.progress}/${quest.target}</span>
            </div>
          ` : ''}
        </div>
        ${isComplete
          ? `<div class="quest-card__check"><svg viewBox="0 0 24 24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>`
          : `<div class="quest-card__reward ${rewardClass}">${rewardIcon}<span>+${quest.reward}</span></div>`
        }
      </div>
    `;
  }).join('');

  // Re-trigger progress bar animations
  setTimeout(() => initProgressBarAnimations(), 100);
}

function getQuestIcon(type, isComplete) {
  const color = isComplete ? '#ffffff' : 'var(--color-navy)';
  const icons = {
    quiz: `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    cards: `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="16" height="16" rx="2"/><path d="M6 2v2"/><path d="M22 8h-2"/><path d="M22 12h-2"/><rect x="6" y="8" width="16" height="16" rx="2" fill="none"/></svg>`,
  };
  return icons[type] || icons.quiz;
}

function renderStreak() {
  const container = $('#streak-days');
  const countEl = $('#streak-count');
  if (!container) return;

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay(); // 0=Sun
  const todayIdx = today === 0 ? 6 : today - 1; // Convert to 0=Mon

  container.innerHTML = NOTEIFY.user.weekStreak.map((active, i) => {
    const isToday = i === todayIdx;
    let stateClass = '';
    if (active) stateClass = 'streak-day--active';
    else if (i < todayIdx) stateClass = 'streak-day--missed';
    if (isToday) stateClass += ' streak-day--today';

    return `
      <div class="streak-day ${stateClass}">
        <div class="streak-day__circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span class="streak-day__label">${days[i]}</span>
      </div>
    `;
  }).join('');

  // Animate streak count
  if (countEl) {
    animateCounter(countEl, NOTEIFY.user.streak, 1200);
  }

  // Stagger day circle reveal
  $$('.streak-day').forEach((day, i) => {
    const circle = day.querySelector('.streak-day__circle');
    if (circle) {
      circle.style.opacity = '0';
      circle.style.transform = 'scale(0.5)';
      setTimeout(() => {
        circle.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
        circle.style.opacity = '1';
        circle.style.transform = 'scale(1)';
      }, 500 + i * 80);
    }
  });
}

function renderRecentActivity() {
  const container = $('#activity-list');
  if (!container) return;

  container.innerHTML = NOTEIFY.recentActivity.map(item => {
    const iconClass = `activity-item__icon--${item.icon}`;
    const icon = getActivityIcon(item.icon);

    return `
      <div class="activity-item">
        <div class="activity-item__icon ${iconClass}">${icon}</div>
        <div class="activity-item__info">
          <div class="activity-item__text">${item.text}</div>
          <div class="activity-item__detail">${item.detail}</div>
        </div>
        <span class="activity-item__time">${item.time}</span>
      </div>
    `;
  }).join('');
}

function getActivityIcon(type) {
  const icons = {
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    badge: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    rocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  };
  return icons[type] || icons.check;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page === 'home') {
    initHomePage();
  }
});
