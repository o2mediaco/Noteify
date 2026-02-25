/* Leagues Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'leagues') return;

  const container = $('#leaderboard');
  if (!container) return;

  container.innerHTML = NOTEIFY.leaderboard.map((entry, i) => {
    const rankClass = i < 3 ? `leaderboard__rank--${i + 1}` : 'leaderboard__rank--default';
    const rowClass = entry.isCurrentUser ? 'leaderboard__row--current' : '';
    const advanceLine = i === 6 ? 'leaderboard__row--advance-line' : '';
    let changeHtml = '';
    if (entry.change > 0) changeHtml = `<span class="leaderboard__change leaderboard__change--up">&#9650;${entry.change}</span>`;
    else if (entry.change < 0) changeHtml = `<span class="leaderboard__change leaderboard__change--down">&#9660;${Math.abs(entry.change)}</span>`;
    else changeHtml = `<span class="leaderboard__change leaderboard__change--same">&mdash;</span>`;

    return `
      <div class="leaderboard__row ${rowClass} ${advanceLine}">
        <div class="leaderboard__rank ${rankClass}">${entry.rank}</div>
        <div class="leaderboard__avatar">${getInitials(entry.name)}</div>
        <div class="leaderboard__info">
          <div class="leaderboard__name">${entry.name}${entry.isCurrentUser ? ' (You)' : ''}</div>
          <div class="leaderboard__streak">
            <svg viewBox="0 0 24 24"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/></svg>
            ${entry.streak} day streak
          </div>
        </div>
        <div class="leaderboard__xp">${formatNumber(entry.xpThisWeek)} XP</div>
        ${changeHtml}
      </div>
    `;
  }).join('');

  animateListItems('.leaderboard__row', 60);
});
