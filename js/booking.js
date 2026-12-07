/**
 * booking.js — reservation rules (BookingService), the booking page
 * and the customer's My Bookings page.
 */
const BookingService = (() => {
  const ACTIVE = ['Pending', 'Confirmed'];   // these statuses occupy a room
  const overlaps = (aIn, aOut, bIn, bOut) => aIn < bOut && bIn < aOut;

  function hasConflict(roomId, checkin, checkout, excludeId = null) {
    if (typeof BookingService === 'undefined') return false;
    return Storage.getBookings().some((b) =>
      b.id !== excludeId && b.roomId === roomId &&
      ACTIVE.includes(b.status) && overlaps(b.checkin, b.checkout, checkin, checkout));
  }

  /** Returns an error message, or null when the stay is valid. */
  function validateStay({ room, checkin, checkout, guests }) {
    const today = Utils.todayISO();
    if (!checkin || !checkout) return 'Please select check-in and check-out dates.';
    if (checkin < today) return 'Check-in date cannot be in the past.';
    if (checkout <= checkin) return 'Check-out must be at least one day after check-in.';
    if (Utils.nightsBetween(checkin, checkout) > Utils.MAX_NIGHTS) return `Stays can be at most ${Utils.MAX_NIGHTS} nights.`;
    if (!guests || guests < 1) return 'Please select at least one guest.';
    if (room) {
      if (!room.available) return `${room.name} is not available for booking.`;
      if (guests > room.capacity) return `${room.name} sleeps up to ${room.capacity} guests.`;
      if (hasConflict(room.id, checkin, checkout)) return `${room.name} is already booked for these dates. Try different dates.`;
    }
    return null;
  }

  /** Creates a pending hold. Payment later issues the permanent BK- ID. */
  function create({ room, hotel, customer, guest, checkin, checkout, guests, requests }) {
    const nights = Utils.nightsBetween(checkin, checkout);
    const p = Utils.priceBreakdown(room.price, nights);
    const booking = {
      id: Storage.uid('HOLD'),
      hotelId: hotel.id, hotelName: hotel.name, hotelCity: hotel.city, hotelOwnerEmail: hotel.ownerEmail,
      roomId: room.id, roomName: room.name, roomImage: room.images[0],
      customerEmail: customer.email,
      guestName: guest.name, guestEmail: guest.email, guestPhone: guest.phone,
      checkin, checkout, nights, guests, pricePerNight: room.price,
      subtotal: p.subtotal, tax: p.tax, total: p.total,
      requests: requests || '', status: 'Pending', paymentStatus: 'Unpaid',
      createdAt: new Date().toISOString()
    };
    const all = Storage.getBookings();
    all.push(booking);
    Storage.saveBookings(all);
    return booking;
  }

  const getById = (id) => Storage.getBookings().find((b) => b.id === id) || null;
  const listForCustomer = (email) => Storage.getBookings()
    .filter((b) => b.customerEmail === email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const listForPartner = (email) => Storage.getBookings().filter((b) => b.hotelOwnerEmail === email);

  function update(id, changes) {
    const all = Storage.getBookings();
    const i = all.findIndex((b) => b.id === id);
    if (i < 0) return null;
    all[i] = { ...all[i], ...changes };
    Storage.saveBookings(all);
    return all[i];
  }

  const refundStatus = (b) => (b.paymentStatus === 'Paid' ? 'Refund Initiated' : b.paymentStatus);
  const canCancel = (b) => b.status !== 'Cancelled' && b.checkin > Utils.todayISO();

  function cancel(id) {
    const b = getById(id);
    if (!b) return { ok: false, message: 'Booking not found.' };
    if (!canCancel(b)) return { ok: false, message: 'This booking can no longer be cancelled.' };
    update(id, { status: 'Cancelled', paymentStatus: refundStatus(b) });
    return { ok: true };
  }

  /** Used by partners and admins, who are not limited by the date rule. */
  function forceCancel(id) {
    const b = getById(id);
    if (b) update(id, { status: 'Cancelled', paymentStatus: refundStatus(b) });
  }
  const confirm = (id) => update(id, { status: 'Confirmed' });

  /* ---------- Booking page (booking.html) ---------- */
  function initBookingPage() {
    if (!Auth.requireLogin()) return;
    const user = Auth.current();
    const account = Storage.getUsers().find((u) => u.email === user.email) || user;
    const room = HotelService.getRoom(Utils.getParam('room'));
    const hotel = room ? HotelService.getHotel(room.hotelId) : null;
    if (!room || !hotel) {
      document.getElementById('b-missing').classList.remove('hidden');
      return;
    }
    document.getElementById('b-layout').classList.remove('hidden');

    const ci = Utils.el('b-checkin');
    const co = Utils.el('b-checkout');
    const guests = Utils.el('b-guests');
    const today = Utils.todayISO();
    const pre = HotelService.readSearch();
    ci.min = today; co.min = today;
    ci.value = pre.checkin; co.value = pre.checkout;
    guests.innerHTML = [1, 2, 3, 4].map((n) => `<option value="${n}">${n} guest${n > 1 ? 's' : ''}</option>`).join('');
    guests.value = String(Math.min(pre.guests, room.capacity));

    Utils.el('b-name').value = account.name || '';
    Utils.el('b-email').value = account.email || '';
    Utils.el('b-phone').value = account.phone || '';

    Utils.el('sum-image').src = room.images[0];
    Utils.el('sum-hotel').textContent = hotel.name;
    Utils.el('sum-room').textContent = `${room.name} · ${room.bedType} · sleeps ${room.capacity}`;
    Utils.el('sum-place').textContent = `${hotel.area}, ${hotel.city}`;

    function refresh() {
      const checkin = ci.value;
      const checkout = co.value;
      if (checkin) co.min = checkin > today ? checkin : today;
      const nights = checkin && checkout > checkin ? Utils.nightsBetween(checkin, checkout) : 0;
      const p = Utils.priceBreakdown(room.price, nights);
      Utils.el('sum-nights').textContent = nights || '—';
      Utils.el('sum-rate').textContent = Utils.formatMoney(room.price);
      Utils.el('sum-subtotal').textContent = Utils.formatMoney(p.subtotal);
      Utils.el('sum-tax').textContent = Utils.formatMoney(p.tax);
      Utils.el('sum-total').textContent = Utils.formatMoney(p.total);
      Utils.el('guest-note').textContent = Number(guests.value) > room.capacity
        ? `This room sleeps up to ${room.capacity} guests.` : '';
    }
    [ci, co, guests].forEach((n) => n.addEventListener('change', refresh));
    refresh();

    Utils.el('b-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const box = Utils.el('b-error');
      box.classList.add('hidden');
      const guest = {
        name: Utils.el('b-name').value.trim(),
        email: Utils.el('b-email').value.trim(),
        phone: Utils.el('b-phone').value.trim()
      };
      const problems = [];
      if (guest.name.length < 3) problems.push('Enter the guest name (at least 3 characters).');
      if (!Auth.isEmail(guest.email)) problems.push('Enter a valid guest email address.');
      if (!Auth.isPhone(guest.phone)) problems.push('Enter a valid 10-digit mobile number.');
      const stayError = validateStay({ room, checkin: ci.value, checkout: co.value, guests: Number(guests.value) });
      if (stayError) problems.push(stayError);
      if (problems.length) {
        box.innerHTML = problems.map((p) => `<div>• ${Utils.escapeHtml(p)}</div>`).join('');
        box.classList.remove('hidden');
        Utils.toast(problems[0], 'error');
        return;
      }
      const booking = create({
        room, hotel, customer: user, guest, checkin: ci.value, checkout: co.value,
        guests: Number(guests.value), requests: Utils.el('b-requests').value.trim()
      });
      Utils.toast('Room held for you. Complete payment to confirm.');
      setTimeout(() => { location.href = `payment.html?booking=${booking.id}`; }, 700);
    });
  }

  /* ---------- My bookings (my-bookings.html) ---------- */
  function initMyBookings() {
    if (!Auth.requireLogin()) return;
    const user = Auth.current();
    const body = Utils.el('mb-body');

    const render = () => {
      const list = listForCustomer(user.email);
      Utils.el('mb-count').textContent = `${list.length} booking${list.length === 1 ? '' : 's'}`;
      body.innerHTML = list.length ? list.map((b) => `
        <tr>
          <td><strong>${Utils.escapeHtml(b.id)}</strong></td>
          <td>${Utils.escapeHtml(b.hotelName)}<br><small class="muted">${Utils.escapeHtml(b.roomName)} · ${Utils.escapeHtml(b.hotelCity)}</small></td>
          <td>${Utils.formatDate(b.checkin)}</td>
          <td>${Utils.formatDate(b.checkout)}</td>
          <td>${Utils.formatMoney(b.total)}</td>
          <td>${Utils.paymentBadge(b.paymentStatus)}</td>
          <td>${Utils.statusBadge(b.status)}</td>
          <td class="actions">
            ${b.paymentStatus === 'Unpaid' && b.status !== 'Cancelled'
              ? `<a class="btn btn-primary btn-sm" href="payment.html?booking=${b.id}">Pay</a>` : ''}
            ${canCancel(b) ? `<button class="btn btn-danger btn-sm" data-cancel="${b.id}">Cancel</button>` : ''}
          </td>
        </tr>`).join('')
        : '<tr><td colspan="8"><div class="empty">No bookings yet. <a class="btn btn-primary btn-sm" href="hotels.html">Find a stay</a></div></td></tr>';
    };

    body.addEventListener('click', async (e) => {
      const id = e.target.closest('[data-cancel]')?.dataset.cancel;
      if (!id) return;
      const b = getById(id);
      const msg = b.paymentStatus === 'Paid'
        ? `Cancel booking ${id}? ${Utils.formatMoney(b.total)} will be refunded.`
        : `Cancel booking ${id}?`;
      if (!(await Utils.confirmDialog(msg, { okText: 'Yes, cancel', danger: true }))) return;
      const res = cancel(id);
      Utils.toast(res.ok ? 'Booking cancelled.' : res.message, res.ok ? 'success' : 'error');
      render();
    });
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'booking') initBookingPage();
    if (page === 'my-bookings') initMyBookings();
  });

  return {
    hasConflict, validateStay, create, getById, listForCustomer, listForPartner,
    update, canCancel, cancel, forceCancel, confirm
  };
})();
