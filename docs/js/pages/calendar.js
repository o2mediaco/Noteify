/* Calendar Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'calendar') return;

  let currentDate = new Date();
  let selectedDate = null;

  renderCalendar();
  renderUpcoming();

  $('#cal-prev')?.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); });
  $('#cal-next')?.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); });
  $('#cal-today')?.addEventListener('click', () => { currentDate = new Date(); renderCalendar(); });

  function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthEl = $('#cal-month');
    if (monthEl) monthEl.textContent = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const today = new Date();

    const container = $('#cal-days');
    if (!container) return;

    let html = '';
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      html += `<div class="calendar-day calendar-day--other-month"><span class="calendar-day__number">${daysInPrev - i}</span></div>`;
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const isSelected = selectedDate === dateStr;
      const dayEvents = NOTEIFY.calendarEvents.filter(e => e.date === dateStr);

      html += `
        <div class="calendar-day ${isToday ? 'calendar-day--today' : ''} ${isSelected ? 'calendar-day--selected' : ''}" data-date="${dateStr}">
          <span class="calendar-day__number">${d}</span>
          <div class="calendar-day__events">
            ${dayEvents.map(e => {
              const cls = getEventDotClass(e.subject);
              return `<div class="calendar-day__event-dot ${cls}" title="${e.title}"></div>`;
            }).join('')}
          </div>
        </div>
      `;
    }
    // Next month days
    const totalCells = firstDay + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
      html += `<div class="calendar-day calendar-day--other-month"><span class="calendar-day__number">${i}</span></div>`;
    }

    container.innerHTML = html;

    // Day click
    $$('.calendar-day:not(.calendar-day--other-month)').forEach(day => {
      day.addEventListener('click', () => {
        selectedDate = day.dataset.date;
        $$('.calendar-day').forEach(d => d.classList.remove('calendar-day--selected'));
        day.classList.add('calendar-day--selected');
        showDayEvents(selectedDate);
      });
    });
  }

  function getEventDotClass(subject) {
    const s = subject.toLowerCase();
    if (s.includes('math')) return 'calendar-day__event-dot--math';
    if (s.includes('science')) return 'calendar-day__event-dot--science';
    if (s.includes('history')) return 'calendar-day__event-dot--history';
    if (s.includes('english')) return 'calendar-day__event-dot--english';
    return 'calendar-day__event-dot--default';
  }

  function showDayEvents(dateStr) {
    const events = NOTEIFY.calendarEvents.filter(e => e.date === dateStr);
    if (events.length === 0) {
      openModal({ title: formatDate(dateStr), body: '<p style="color:var(--color-muted)">No events on this day.</p>' });
      return;
    }
    const body = events.map(e => `
      <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) 0;border-bottom:1px solid var(--color-border)">
        <span class="tag ${getSubjectTagClass(e.subject)}">${e.subject}</span>
        <div style="flex:1"><strong>${e.title}</strong><br><small style="color:var(--color-muted)">${e.time} &bull; ${e.type}</small></div>
      </div>
    `).join('');
    openModal({ title: formatDate(dateStr), body });
  }

  function renderUpcoming() {
    const container = $('#upcoming-events');
    if (!container) return;
    const today = new Date().toISOString().split('T')[0];
    const upcoming = NOTEIFY.calendarEvents
      .filter(e => e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);

    container.innerHTML = upcoming.map(e => {
      const d = new Date(e.date);
      return `
        <div class="event-item">
          <div class="event-item__date-box">
            <span class="event-item__date-day">${d.getDate()}</span>
            <span class="event-item__date-month">${d.toLocaleDateString('en-US', { month: 'short' })}</span>
          </div>
          <div class="event-item__info">
            <div class="event-item__title">${e.title}</div>
            <div class="event-item__meta"><span class="tag ${getSubjectTagClass(e.subject)}">${e.subject}</span> &bull; ${e.time}</div>
          </div>
          <span class="event-item__countdown">${daysUntil(e.date)}</span>
        </div>
      `;
    }).join('');
  }
});
