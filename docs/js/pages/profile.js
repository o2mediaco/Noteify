/* Profile Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'profile') return;

  const user = NOTEIFY.user;
  const stats = NOTEIFY.profileStats;

  // Animate stat counters
  const counters = [
    { el: '#stat-xp', val: user.xp },
    { el: '#stat-streak', val: user.streak },
    { el: '#stat-quizzes', val: user.quizzesCompleted },
    { el: '#stat-accuracy', val: user.accuracy }
  ];
  counters.forEach(c => {
    const el = $(c.el);
    if (el) animateCounter(el, c.val, 1000);
  });

  // Render heatmap
  const heatmap = $('#study-heatmap');
  if (heatmap) {
    heatmap.innerHTML = stats.studyHeatmap.map(d => {
      let level = '';
      if (d.minutes === 0) level = '';
      else if (d.minutes < 15) level = 'heatmap__cell--l1';
      else if (d.minutes < 30) level = 'heatmap__cell--l2';
      else if (d.minutes < 45) level = 'heatmap__cell--l3';
      else level = 'heatmap__cell--l4';
      return `<div class="heatmap__cell ${level}" title="${d.date}: ${d.minutes} min"></div>`;
    }).join('');
  }

  // Chart.js charts
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = "'Outfit', sans-serif";
  Chart.defaults.color = '#6b7280';

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { grid: { color: '#f3f4f6' }, border: { display: false }, beginAtZero: true }
    }
  };

  // Quizzes per week
  const c1 = $('#chart-quizzes');
  if (c1) new Chart(c1, { type: 'bar', data: { labels: stats.weekLabels, datasets: [{ data: stats.quizzesPerWeek, backgroundColor: '#7dad3e', borderRadius: 6, barThickness: 20 }] }, options: chartOpts });

  // Accuracy trend
  const c2 = $('#chart-accuracy');
  if (c2) new Chart(c2, { type: 'line', data: { labels: stats.accuracyLabels, datasets: [{ data: stats.accuracyTrend, borderColor: '#236477', backgroundColor: 'rgba(35,100,119,0.08)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#236477' }] }, options: { ...chartOpts, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, min: 50, max: 100 } } } });

  // Time by subject
  const c3 = $('#chart-subjects');
  if (c3) new Chart(c3, { type: 'doughnut', data: { labels: stats.timeBySubject.labels, datasets: [{ data: stats.timeBySubject.data, backgroundColor: stats.timeBySubject.colors, borderWidth: 0, hoverOffset: 6 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle' } } } } });

  // XP per day
  const c4 = $('#chart-xp');
  if (c4) new Chart(c4, { type: 'bar', data: { labels: stats.dayLabels, datasets: [{ data: stats.xpPerDay, backgroundColor: '#f59e0b', borderRadius: 6, barThickness: 20 }] }, options: chartOpts });
});
