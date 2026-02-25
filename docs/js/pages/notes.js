/* Notes Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'notes') return;

  let currentFolder = 'all';
  let currentView = 'grid';
  let sortBy = 'date';

  renderFolders();
  renderNotes();

  // Search
  const search = $('#notes-search');
  if (search) search.addEventListener('input', debounce(() => renderNotes(), 200));

  // Sort
  const sortSelect = $('#notes-sort');
  if (sortSelect) sortSelect.addEventListener('change', (e) => { sortBy = e.target.value; renderNotes(); });

  // View toggle
  $$('.notes-view-toggle__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.notes-view-toggle__btn').forEach(b => b.classList.remove('notes-view-toggle__btn--active'));
      btn.classList.add('notes-view-toggle__btn--active');
      currentView = btn.dataset.view;
      renderNotes();
    });
  });

  // Upload zone
  const zone = $('#upload-zone');
  if (zone) {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('upload-zone--dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('upload-zone--dragover'));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('upload-zone--dragover'); showToast('Notes scanned! (Mockup)'); });
    zone.addEventListener('click', () => showToast('Camera / file picker would open here'));
  }

  function renderFolders() {
    const container = $('#notes-folders');
    if (!container) return;
    container.innerHTML = NOTEIFY.folders.map(f => `
      <div class="folder-item ${f.id === currentFolder ? 'folder-item--active' : ''}" data-folder="${f.id}">
        <span class="folder-item__icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg></span>
        <span>${f.name}</span>
        <span class="folder-item__count">${f.count}</span>
      </div>
    `).join('');

    $$('.folder-item').forEach(item => {
      item.addEventListener('click', () => {
        currentFolder = item.dataset.folder;
        renderFolders();
        renderNotes();
      });
    });
  }

  function renderNotes() {
    const container = $('#notes-content');
    if (!container) return;
    const searchVal = ($('#notes-search')?.value || '').toLowerCase();

    let notes = NOTEIFY.notes;
    if (currentFolder !== 'all') {
      const folderName = NOTEIFY.folders.find(f => f.id === currentFolder)?.name;
      notes = notes.filter(n => n.folder === folderName);
    }
    if (searchVal) notes = notes.filter(n => n.title.toLowerCase().includes(searchVal) || n.subject.toLowerCase().includes(searchVal));

    if (sortBy === 'date') notes.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sortBy === 'name') notes.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'subject') notes.sort((a, b) => a.subject.localeCompare(b.subject));

    if (notes.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state__title">No notes yet</div><div class="empty-state__desc">Scan your first notes to get started!</div></div>';
      return;
    }

    if (currentView === 'grid') {
      container.innerHTML = `<div class="notes-grid">${notes.map(n => `
        <div class="note-card">
          <span class="tag ${getSubjectTagClass(n.subject)} note-card__tag">${n.subject}</span>
          <div class="note-card__title">${n.title}</div>
          <div class="note-card__preview">${n.preview}</div>
          <div class="note-card__meta">
            <span>${formatDate(n.date)}</span>
            <span>${n.pages} pages</span>
          </div>
        </div>
      `).join('')}</div>`;
    } else {
      container.innerHTML = `<div class="notes-list-view">${notes.map(n => `
        <div class="note-row">
          <span class="tag ${getSubjectTagClass(n.subject)}">${n.subject}</span>
          <span class="note-row__title">${n.title}</span>
          <span class="note-row__date">${formatDate(n.date)}</span>
          <span class="note-row__pages">${n.pages} pg</span>
        </div>
      `).join('')}</div>`;
    }
  }
});
