/**
 * partner.js — Partner dashboard (partner.html) for hotel owners.
 * Partners list hotels (pending admin approval), manage their rooms
 * and handle bookings for their own properties.
 */
(() => {
  const COVER_OPTIONS = [1, 2, 3, 4, 5, 6];
  const ACTIVE_STATUSES = ['Pending', 'Confirmed'];
  const el = (id) => Utils.el(id);
  const esc = (s) => Utils.escapeHtml(s);

  function initPartner() {
    if (!Auth.requireRole('partner')) return;
    const user = Auth.current();
    el('partner-name').textContent = user.name;
    el('p-cover').innerHTML = COVER_OPTIONS.map((n) => `<option value="assets/images/hotel-${n}.svg">Style ${n}</option>`).join('');

    document.querySelectorAll('[data-section]').forEach((b) => b.addEventListener('click', () => show(b.dataset.section)));
    el('p-logout').addEventListener('click', () => { Auth.logout(); location.href = 'index.html'; });
    el('p-add-hotel-btn').addEventListener('click', () => el('p-hotel-card').classList.toggle('hidden'));
    el('p-cancel-hotel').addEventListener('click', () => el('p-hotel-card').classList.add('hidden'));
    el('p-hotel-form').addEventListener('submit', onAddHotel);
    el('p-room-hotel').addEventListener('change', renderRooms);
    el('p-room-form').addEventListener('submit', onAddRoom);
    el('p-rooms-body').addEventListener('click', onRoomAction);
    el('p-rooms-body').addEventListener('change', onAvailChange);
    el('p-bookings-body').addEventListener('click', onBookingAction);
    el('p-hotels-body').addEventListener('click', (e) => {
      const id = e.target.closest('[data-manage]')?.dataset.manage;
      if (!id) return;
      el('p-room-hotel').value = id;
      show('rooms');
      renderRooms();
    });
    refreshAll();
  }

  const myHotels = () => Storage.getHotels().filter((h) => h.ownerEmail === Auth.current().email);
  const myHotelIds = () => myHotels().map((h) => h.id);
  const myBookings = () => Storage.getBookings().filter((b) => myHotelIds().includes(b.hotelId));

  function show(name) {
    document.querySelectorAll('[data-section]').forEach((b) => b.classList.toggle('active', b.dataset.section === name));
    document.querySelectorAll('.admin-section').forEach((s) => s.classList.toggle('active', s.id === 'sec-' + name));
  }

  function refreshAll() {
    renderStats();
    renderHotels();
    populateHotelSelect();
    renderRooms();
    renderBookings();
  }

  function renderStats() {
    const hotels = myHotels();
    const ids = hotels.map((h) => h.id);
    const rooms = Storage.getRooms().filter((r) => ids.includes(r.hotelId));
    const bookings = myBookings();
    const revenue = bookings.filter((b) => b.paymentStatus === 'Paid').reduce((s, b) => s + b.total, 0);
    el('ps-hotels').textContent = hotels.length;
    el('ps-pending').textContent = hotels.filter((h) => h.status === 'pending').length;
    el('ps-rooms').textContent = rooms.length;
    el('ps-bookings').textContent = bookings.length;
    el('ps-revenue').textContent = Utils.formatMoney(revenue);
  }

  function renderHotels() {
    const hotels = myHotels();
    const rooms = Storage.getRooms();
    el('p-hotels-body').innerHTML = hotels.length ? hotels.map((h) => `
    <tr>
      <td><strong>${esc(h.name)}</strong><br><small class="muted">${esc(h.area)}, ${esc(h.city)}</small></td>
      <td>${esc(h.type)}</td>
      <td>${rooms.filter((r) => r.hotelId === h.id).length}</td>
      <td>${statusTag(h.status)}</td>
      <td class="actions"><button class="btn btn-sm btn-outline" data-manage="${h.id}">Manage rooms</button></td>
    </tr>`).join('') : '<tr><td colspan="5"><div class="empty">You have not listed a property yet.</div></td></tr>';
  }

  const statusTag = (s) => Utils.badge(
    { approved: 'Live', pending: 'Pending approval', suspended: 'Suspended' }[s] || s,
    { approved: 'success', pending: 'warning', suspended: 'danger' }[s] || 'muted'
  );

  function populateHotelSelect() {
    const sel = el('p-room-hotel');
    const current = sel.value;
    sel.innerHTML = myHotels().map((h) => `<option value="${h.id}">${esc(h.name)} (${esc(h.city)})</option>`).join('');
    if (current && myHotelIds().includes(current)) sel.value = current;
  }

  function onAddHotel(e) {
    e.preventDefault();
    const v = (id) => el(id).value.trim();
    const amenities = v('p-amenities').split(',').map((s) => s.trim()).filter(Boolean);
    if (v('p-name').length < 3 || !v('p-city') || !v('p-area')) {
      Utils.toast('Enter the hotel name, city and area.', 'error');
      return;
    }
    if (v('p-desc').length < 20) { Utils.toast('Description needs at least 20 characters.', 'error'); return; }
    if (!amenities.length) { Utils.toast('Add at least one amenity.', 'error'); return; }

    const hotels = Storage.getHotels();
    hotels.push({
      id: Storage.uid('H'), name: v('p-name'), city: v('p-city'), area: v('p-area'),
      type: v('p-type'), rating: 4.0, reviewCount: 0, amenities, description: v('p-desc'),
      address: `${v('p-area')}, ${v('p-city')}`, cover: v('p-cover'),
      status: 'pending', ownerEmail: Auth.current().email, createdAt: new Date().toISOString()
    });
    Storage.saveHotels(hotels);
    e.target.reset();
    el('p-hotel-card').classList.add('hidden');
    Utils.toast('Property submitted. It goes live once an admin approves it.');
    refreshAll();
  }

  function renderRooms() {
    const hotelId = el('p-room-hotel').value;
    const rooms = Storage.getRooms().filter((r) => r.hotelId === hotelId);
    el('p-rooms-body').innerHTML = rooms.length ? rooms.map((r) => `
    <tr>
      <td><strong>${esc(r.name)}</strong><br><small class="muted">${r.capacity} guests · ${esc(r.bedType)}</small></td>
      <td><div class="inline-edit">
        <input type="number" min="1" value="${r.price}" data-price="${r.id}" aria-label="Price for ${esc(r.name)}">
        <button class="btn btn-sm btn-outline" data-action="save-price" data-id="${r.id}">Save</button>
      </div></td>
      <td><select data-avail="${r.id}" aria-label="Availability">
        <option value="true" ${r.available ? 'selected' : ''}>Available</option>
        <option value="false" ${!r.available ? 'selected' : ''}>Unavailable</option>
      </select></td>
      <td class="actions"><button class="btn btn-sm btn-danger" data-action="delete" data-id="${r.id}"><i class="fa-solid fa-trash"></i></button></td>
    </tr>`).join('') : '<tr><td colspan="4"><div class="empty">No rooms yet for this property. Add one below.</div></td></tr>';
  }

  function updateRoom(id, changes) {
    const rooms = Storage.getRooms();
    const i = rooms.findIndex((r) => r.id === id);
    if (i >= 0) { rooms[i] = { ...rooms[i], ...changes }; Storage.saveRooms(rooms); }
  }

  function onAvailChange(e) {
    const id = e.target.dataset.avail;
    if (!id) return;
    updateRoom(id, { available: e.target.value === 'true' });
    Utils.toast('Availability updated.');
    renderStats();
  }

  async function onRoomAction(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === 'save-price') {
      const price = Number(document.querySelector(`[data-price="${id}"]`).value);
      if (!(price > 0)) { Utils.toast('Enter a price above zero.', 'error'); return; }
      updateRoom(id, { price });
      Utils.toast('Price updated.');
      return;
    }
    if (btn.dataset.action === 'delete') {
      const today = Utils.todayISO();
      const busy = Storage.getBookings().some((b) => b.roomId === id && ACTIVE_STATUSES.includes(b.status) && b.checkout > today);
      if (busy) { Utils.toast('This room has upcoming bookings. Mark it unavailable instead.', 'error'); return; }
      if (!(await Utils.confirmDialog('Delete this room type? This cannot be undone.', { okText: 'Delete', danger: true }))) return;
      Storage.saveRooms(Storage.getRooms().filter((r) => r.id !== id));
      Utils.toast('Room deleted.');
      refreshAll();
    }
  }

  function onAddRoom(e) {
    e.preventDefault();
    const v = (id) => el(id).value.trim();
    const hotelId = el('p-room-hotel').value;
    if (!hotelId) { Utils.toast('Add a property first.', 'error'); return; }
    const data = {
      name: v('pr-name'), type: el('pr-type').value, price: Number(el('pr-price').value),
      capacity: Number(el('pr-capacity').value), bedType: v('pr-bed'), size: v('pr-size') || '—',
      facilities: v('pr-facilities').split(',').map((s) => s.trim()).filter(Boolean)
    };
    if (data.name.length < 3) { Utils.toast('Room name must be at least 3 characters.', 'error'); return; }
    if (!(data.price > 0)) { Utils.toast('Price must be above zero.', 'error'); return; }
    if (!(data.capacity >= 1 && data.capacity <= 10)) { Utils.toast('Capacity must be between 1 and 10.', 'error'); return; }
    if (!data.bedType) { Utils.toast('Bed type is required.', 'error'); return; }
    const rooms = Storage.getRooms();
    rooms.push({
      id: Storage.uid('R'), hotelId, ...data, available: true,
      images: [`assets/images/room-${data.type}.svg`]
    });
    Storage.saveRooms(rooms);
    e.target.reset();
    Utils.toast('Room added and available for booking.');
    refreshAll();
  }

  function renderBookings() {
    const list = myBookings().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    el('p-bookings-body').innerHTML = list.length ? list.map((b) => `
    <tr>
      <td><strong>${esc(b.id)}</strong></td>
      <td>${esc(b.guestName)}<br><small class="muted">${esc(b.guestPhone)}</small></td>
      <td>${esc(b.hotelName)} · ${esc(b.roomName)}</td>
      <td>${Utils.formatDate(b.checkin)} → ${Utils.formatDate(b.checkout)}</td>
      <td>${Utils.formatMoney(b.total)}</td>
      <td>${Utils.paymentBadge(b.paymentStatus)}</td>
      <td>${Utils.statusBadge(b.status)}</td>
      <td class="actions">
        ${b.status === 'Pending' ? `<button class="btn btn-sm btn-primary" data-bk="confirm" data-id="${b.id}">Confirm</button>` : ''}
        ${b.status !== 'Cancelled' ? `<button class="btn btn-sm btn-danger" data-bk="cancel" data-id="${b.id}">Cancel</button>` : ''}
      </td>
    </tr>`).join('') : '<tr><td colspan="8"><div class="empty">No bookings for your properties yet.</div></td></tr>';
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

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'partner') initPartner();
  });
})();
