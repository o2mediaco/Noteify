/* Journey Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'journey') return;

  const container = $('#journey-units');
  if (!container) return;

  container.innerHTML = NOTEIFY.journeyUnits.map(unit => {
    const isExpanded = unit.expanded;
    const isLocked = unit.progress === 0 && unit.id > 1;
    return `
      <div class="unit-section ${isExpanded ? 'unit-section--expanded' : ''} ${isLocked ? 'unit-section--locked' : ''}">
        <div class="unit-header" data-unit="${unit.id}">
          <div class="unit-header__icon">
            <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <div class="unit-header__info">
            <div class="unit-header__title">${unit.title}</div>
            <div class="unit-header__meta">
              <span class="tag ${getSubjectTagClass(unit.subject)}">${unit.subject}</span>
              <div class="unit-header__progress-bar">
                <div class="progress progress--sm">
                  <div class="progress__bar" style="width:${unit.progress}%"></div>
                </div>
              </div>
              <span>${unit.progress}%</span>
            </div>
          </div>
          <div class="unit-header__chevron">
            <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
        <div class="unit-levels ${!isExpanded ? 'unit-levels--collapsed' : ''}" id="unit-levels-${unit.id}">
          <div class="level-path">
            ${unit.levels.map((level, i) => {
              const prevState = i > 0 ? unit.levels[i - 1].state : null;
              const connector = i > 0 ? `<div class="level-connector ${prevState === 'completed' ? 'level-connector--completed' : ''}"></div>` : '';
              return `
                ${connector}
                <div class="level-node-wrapper">
                  <div class="level-node-inner" data-level="${level.id}" data-state="${level.state}">
                    <div class="level-node level-node--${level.state}">
                      ${level.state === 'completed' ? `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                      ${level.state === 'current' ? `<span>${i + 1}</span>` : ''}
                      ${level.state === 'locked' ? `<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>` : ''}
                      ${level.state === 'completed' ? `<div class="level-node__check"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" stroke-linecap="round"/></svg></div>` : ''}
                      ${level.state === 'locked' ? `<div class="level-node__lock"><svg viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"/></svg></div>` : ''}
                    </div>
                    <span class="level-topic">${level.topic}</span>
                    ${level.accuracy ? `<span class="level-accuracy">${level.accuracy}% accuracy</span>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Toggle units
  $$('.unit-header').forEach(header => {
    header.addEventListener('click', () => {
      const unitId = header.dataset.unit;
      const section = header.closest('.unit-section');
      const levels = $(`#unit-levels-${unitId}`);
      const isExpanded = section.classList.contains('unit-section--expanded');
      section.classList.toggle('unit-section--expanded');
      levels.classList.toggle('unit-levels--collapsed');
    });
  });

  // Level node click → modal
  $$('.level-node-inner').forEach(node => {
    node.addEventListener('click', (e) => {
      e.stopPropagation();
      const state = node.dataset.state;
      if (state === 'locked') return;
      const levelId = parseInt(node.dataset.level);
      let level = null;
      NOTEIFY.journeyUnits.forEach(u => u.levels.forEach(l => { if (l.id === levelId) level = l; }));
      if (!level) return;
      openModal({
        title: level.topic,
        body: `
          <div style="text-align:center;">
            ${level.accuracy ? `<div class="stat-card__value" style="margin-bottom:var(--space-2)">${level.accuracy}%</div><div class="stat-card__label" style="margin-bottom:var(--space-4)">Accuracy</div>` : '<p style="color:var(--color-muted);margin-bottom:var(--space-4)">Ready to begin this level!</p>'}
            ${level.xpEarned ? `<p style="font-size:var(--fs-sm);color:var(--color-muted)">XP earned: ${level.xpEarned} &bull; Time: ${level.timeSpent}</p>` : ''}
          </div>
        `,
        footer: `<button class="btn btn--primary" onclick="closeModal()">${state === 'completed' ? 'Review' : 'Start'}</button>`
      });
    });
  });

  // Scroll to current node
  setTimeout(() => {
    const current = $('.level-node--current');
    if (current) current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 600);
});
