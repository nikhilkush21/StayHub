/**
 * admin.js — Platform admin dashboard (admin.html).
 * Approves partner properties, suspends hotels, manages bookings,
 * views users and shows revenue reports.
 *
 * SECURITY NOTE: the role check runs in the browser and is a demo only.
 */
(() => {
  const el = (id) => Utils.el(id);
  const esc = (s) => Utils.escapeHtml(s);

  function initAdmin() {
    if (!Auth.requireRole('admin')) return;
    el('admin-name').textContent = Auth.current().name;
    document.querySelectorAll('[data-section]').forEach((b) => b.addEventListener('click', () => show(b.dataset.section)));
    el('admin-logout').addEventListener('click', async () => {
      if (!(await Utils.confirmDialog('Log out of the admin panel?', { okText: 'Logout' }))) return;
      Auth.logout();
      location.href = 'index.html';
    });
    el('a-hotels-body').addEventListener('click', onHotelAction);
    el('a-bookings-body').addEventListener('click', onBookingAction);
    el('a-bk-search').addEventListener('input', renderBookings);
    el('a-bk-status').addEventListener('change', renderBookings);
    refreshAll();
  }

  function show(name) {
    document.querySelectorAll('[data-section]').forEach((b) => b.classList.toggle('active', b.dataset.section === name));
    document.querySelectorAll('.admin-section').forEach((s) => s.classList.toggle('active', s.id === 'sec-' + name));
    if (name === 'reports') renderReports();
  }

  function refreshAll() {
    renderStats();
    renderHotels();
    renderBookings();
    renderUsers();
    renderReports();
  }

  function renderStats() {
    const hotels = Storage.getHotels();
    const bookings = Storage.getBookings();
    const users = Storage.getUsers();
    const revenue = bookings.filter((b) => b.paymentStatus === 'Paid').reduce((s, b) => s + b.total, 0);
    el('as-hotels').textContent = hotels.length;
    el('as-pending').textContent = hotels.filter((h) => h.status === 'pending').length;
    el('as-bookings').textContent = bookings.length;
    el('as-revenue').textContent = Utils.formatMoney(revenue);
    el('as-customers').textContent = users.filter((u) => u.role === 'customer').length;
    el('as-partners').textContent = users.filter((u) => u.role === 'partner').length;
  }

  const statusTag = (s) => Utils.badge(
    { approved: 'Live', pending: 'Pending approval', suspended: 'Suspended' }[s] || s,
    { approved: 'success', pending: 'warning', suspended: 'danger' }[s] || 'muted'
  );

  function renderHotels() {
    const rooms = Storage.getRooms();
    const hotels = Storage.getHotels().slice().sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1));
    el('a-hotels-body').innerHTML = hotels.length ? hotels.map((h) => `
    <tr>
      <td><strong>${esc(h.name)}</strong><br><small class="muted">${esc(h.area)}, ${esc(h.city)} · ${esc(h.type)}</small></td>
      <td>${esc(h.ownerEmail)}</td>
      <td>${rooms.filter((r) => r.hotelId === h.id).length}</td>
      <td>${statusTag(h.status)}</td>
      <td class="actions">
        ${h.status !== 'approved' ? `<button class="btn btn-sm btn-primary" data-h="approve" data-id="${h.id}">Approve</button>` : ''}
        ${h.status === 'approved' ? `<button class="btn btn-sm btn-danger" data-h="suspend" data-id="${h.id}">Suspend</button>` : ''}
      </td>
    </tr>`).join('') : '<tr><td colspan="5"><div class="empty">No properties yet.</div></td></tr>';
  }

  function setHotelStatus(id, status) {
    const hotels = Storage.getHotels();
    const i = hotels.findIndex((h) => h.id === id);
    if (i >= 0) { hotels[i].status = status; Storage.saveHotels(hotels); }
  }

  async function onHotelAction(e) {
    const btn = e.target.closest('[data-h]');
    if (!btn) return;
    const hotel = Storage.getHotels().find((h) => h.id === btn.dataset.id);
    if (!hotel) return;
    if (btn.dataset.h === 'approve') {
      setHotelStatus(hotel.id, 'approved');
      Utils.toast(`${hotel.name} is now live.`);
    }
    if (btn.dataset.h === 'suspend') {
      if (!(await Utils.confirmDialog(`Suspend ${hotel.name}? It will disappear from search results.`, { okText: 'Suspend', danger: true }))) return;
      setHotelStatus(hotel.id, 'suspended');
      Utils.toast(`${hotel.name} suspended.`);
    }
    refreshAll();
  }

  function renderBookings() {
    const q = el('a-bk-search').value.trim().toLowerCase();
    const status = el('a-bk-status').value;
    const list = Storage.getBookings()
      .filter((b) => status === 'all' || b.status === status)
      .filter((b) => !q || [b.id, b.hotelName, b.guestName, b.guestEmail, b.customerEmail].join(' ').toLowerCase().includes(q))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    el('a-bookings-body').innerHTML = list.length ? list.map((b) => `
    <tr>
      <td><strong>${esc(b.id)}</strong></td>
      <td>${esc(b.hotelName)}<br><small class="muted">${esc(b.roomName)}</small></td>
      <td>${esc(b.guestName)}<br><small class="muted">${esc(b.guestEmail)}</small></td>
      <td>${Utils.formatDate(b.checkin)} → ${Utils.formatDate(b.checkout)}</td>
      <td>${Utils.formatMoney(b.total)}</td>
      <td>${Utils.paymentBadge(b.paymentStatus)}</td>
      <td>${Utils.statusBadge(b.status)}</td>
      <td class="actions">
        ${b.status === 'Pending' ? `<button class="btn btn-sm btn-primary" data-bk="confirm" data-id="${b.id}">Confirm</button>` : ''}
        ${b.status !== 'Cancelled' ? `<button class="btn btn-sm btn-danger" data-bk="cancel" data-id="${b.id}">Cancel</button>` : ''}
      </td>
    </tr>`).join('') : '<tr><td colspan="8"><div class="empty">No bookings match your filters.</div></td></tr>';
  }

  async function onBookingAction(e) {
    const btn = e.target.closest('[data-bk]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.bk === 'confirm') {
      BookingService.confirm(id);
      Utils.toast(`Booking ${id} confirmed.`);
    }
    if (btn.dataset.bk === 'cancel') {
      if (!(await Utils.confirmDialog(`Cancel booking ${id}?`, { okText: 'Cancel booking', danger: true }))) return;
      BookingService.forceCancel(id);
      Utils.toast(`Booking ${id} cancelled.`);
    }
    refreshAll();
  }

  function renderUsers() {
    const bookings = Storage.getBookings();
    el('a-users-body').innerHTML = Storage.getUsers().map((u) => {
      const count = bookings.filter((b) => b.customerEmail === u.email).length;
      return `<tr>
      <td><strong>${esc(u.name)}</strong></td>
      <td>${esc(u.email)}</td>
      <td>${esc(u.phone)}</td>
      <td>${Utils.badge(u.role, u.role === 'admin' ? 'warning' : u.role === 'partner' ? 'info' : 'muted')}</td>
      <td>${count}</td>
      <td>${Utils.formatDate(u.createdAt)}</td>
    </tr>`;
    }).join('');
  }

  /** Bar chart of paid revenue per city, drawn with CSS. */
  function renderReports() {
    const hotels = Storage.getHotels();
    const cityOf = Object.fromEntries(hotels.map((h) => [h.id, h.city]));
    const bookings = Storage.getBookings();
    const paid = bookings.filter((b) => b.paymentStatus === 'Paid');
    const byCity = {};
    paid.forEach((b) => { const c = cityOf[b.hotelId] || b.hotelCity || 'Other'; byCity[c] = (byCity[c] || 0) + b.total; });
    const items = Object.entries(byCity).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...items.map((i) => i[1]), 1);

    el('ar-revenue-city').innerHTML = items.length ? items.map(([city, total]) => `
    <div class="hbar">
      <span>${esc(city)}</span>
      <div class="track"><div class="fill" style="width:${(total / max) * 100}%"></div></div>
      <b>${Utils.formatMoney(total)}</b>
    </div>`).join('') : '<div class="empty">No paid bookings yet.</div>';

    const counts = ['Pending', 'Confirmed', 'Cancelled'].map((s) => ({ s, n: bookings.filter((b) => b.status === s).length }));
    const total = bookings.length || 1;
    el('ar-status').innerHTML = counts.map(({ s, n }) => `
    <div class="hbar">
      <span>${s}</span>
      <div class="track"><div class="fill" style="width:${(n / total) * 100}%"></div></div>
      <b>${n} (${Math.round((n / total) * 100)}%)</b>
    </div>`).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'admin') initAdmin();
  });
})();
