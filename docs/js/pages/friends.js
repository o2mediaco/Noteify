/* Friends Page */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'friends') return;

  renderFriendRequests();
  renderFriendsList(NOTEIFY.friends);

  // Search
  const search = $('#friends-search');
  if (search) {
    search.addEventListener('input', debounce((e) => {
      const q = e.target.value.toLowerCase();
      const filtered = NOTEIFY.friends.filter(f => f.name.toLowerCase().includes(q));
      renderFriendsList(filtered);
    }, 200));
  }
});

function renderFriendRequests() {
  const container = $('#friend-requests');
  if (!container) return;
  container.innerHTML = NOTEIFY.friendRequests.map(r => `
    <div class="request-card" id="request-${r.id}">
      <div class="request-card__avatar">${getInitials(r.name)}</div>
      <div class="request-card__name">${r.name}</div>
      <div class="request-card__mutuals">${r.mutuals} mutual friends</div>
      <div class="request-card__actions">
        <button class="btn btn--primary btn--sm" style="flex:1" onclick="acceptRequest(${r.id})">Accept</button>
        <button class="btn btn--ghost btn--sm" style="flex:1" onclick="declineRequest(${r.id})">Decline</button>
      </div>
    </div>
  `).join('');
}

function renderFriendsList(friends) {
  const container = $('#friends-list');
  if (!container) return;
  if (friends.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-state__title">No friends found</div><div class="empty-state__desc">Try a different search term</div></div>';
    return;
  }
  container.innerHTML = friends.map(f => `
    <div class="friend-card">
      <div class="friend-card__avatar">
        ${getInitials(f.name)}
        <div class="friend-card__status friend-card__status--${f.status}"></div>
      </div>
      <div class="friend-card__info">
        <div class="friend-card__name">${f.name}</div>
        <div class="friend-card__detail">${f.mutuals} mutual &bull; ${f.source}</div>
        <div class="friend-card__activity">${f.activity}</div>
      </div>
      <button class="btn btn--ghost btn--sm friend-card__action">Message</button>
    </div>
  `).join('');
  animateListItems('.friend-card', 50);
}

function acceptRequest(id) {
  const card = $(`#request-${id}`);
  if (card) {
    card.style.transition = 'all 0.3s ease';
    card.style.transform = 'scale(0.9)';
    card.style.opacity = '0';
    setTimeout(() => card.remove(), 300);
    showToast('Friend request accepted!');
  }
}

function declineRequest(id) {
  const card = $(`#request-${id}`);
  if (card) {
    card.style.transition = 'all 0.3s ease';
    card.style.opacity = '0';
    setTimeout(() => card.remove(), 300);
  }
}
