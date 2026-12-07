/**
 * payment.js — simulated payment (payment.html).
 * No real money moves and no card details are collected.
 */
const PaymentService = (() => {
  function record(bookingId, method, status, amount) {
    const list = Storage.getPayments();
    list.push({ id: Storage.uid('PAY'), bookingId, method, amount, status, date: new Date().toISOString() });
    Storage.savePayments(list);
  }

  /** Replaces the temporary HOLD ID with a permanent BK- booking ID. */
  function complete(holdId, method) {
    const hold = BookingService.getById(holdId);
    const cash = method === 'cash';
    const bookingId = Storage.uid('BK');
    BookingService.update(holdId, {
      id: bookingId, status: 'Confirmed',
      paymentStatus: cash ? 'Pay at Hotel' : 'Paid',
      paymentMethod: method, paidAt: new Date().toISOString()
    });
    record(bookingId, method, cash ? 'Pending' : 'Success', hold.total);
    return bookingId;
  }
  return { record, complete };
})();

const METHOD_LABELS = { upi: 'UPI', credit: 'Credit card', debit: 'Debit card', cash: 'Pay at hotel' };

function initPayment() {
  if (!Auth.requireLogin()) return;
  const user = Auth.current();
  const show = (id, on) => Utils.el(id).classList.toggle('hidden', !on);
  const holdId = Utils.getParam('booking');
  let booking = holdId ? BookingService.getById(holdId) : null;

  if (!booking || booking.customerEmail !== user.email) {
    show('pay-not-found', true);
    show('pay-form-wrap', false);
    return;
  }

  const showConfirmation = (b) => {
    show('pay-form-wrap', false);
    show('pay-confirmation', true);
    Utils.el('conf-id').textContent = b.id;
    Utils.el('conf-hotel').textContent = `${b.hotelName}, ${b.hotelCity}`;
    Utils.el('conf-room').textContent = b.roomName;
    Utils.el('conf-guest').textContent = b.guestName;
    Utils.el('conf-dates').textContent = `${Utils.formatDate(b.checkin)} → ${Utils.formatDate(b.checkout)}`;
    Utils.el('conf-total').textContent = Utils.formatMoney(b.total);
    Utils.el('conf-method').textContent = METHOD_LABELS[b.paymentMethod] || '—';
    Utils.el('conf-status').innerHTML = `${Utils.statusBadge(b.status)} ${Utils.paymentBadge(b.paymentStatus)}`;
    history.replaceState(null, '', `payment.html?booking=${b.id}`);
    Utils.toast(`Booking confirmed. Your ID is ${b.id}`);
  };

  if (booking.status === 'Cancelled') {
    show('pay-form-wrap', false);
    show('pay-cancelled', true);
    return;
  }
  if (booking.paymentStatus === 'Paid' || booking.paymentStatus === 'Pay at Hotel') { showConfirmation(booking); return; }

  Utils.el('pay-hotel').textContent = booking.hotelName;
  Utils.el('pay-room').textContent = booking.roomName;
  Utils.el('pay-dates').textContent = `${Utils.formatDate(booking.checkin)} → ${Utils.formatDate(booking.checkout)} (${booking.nights} night${booking.nights > 1 ? 's' : ''})`;
  Utils.el('pay-amount').textContent = Utils.formatMoney(booking.total);
  Utils.el('pay-btn-amount').textContent = Utils.formatMoney(booking.total);
  Utils.el('pay-ref').textContent = booking.id;
  Utils.el('pay-summary-image').src = booking.roomImage;

  const form = Utils.el('pay-form');
  const method = () => form.querySelector('input[name="method"]:checked').value;
  const panels = () => {
    const m = method();
    Utils.el('panel-upi').classList.toggle('hidden', m !== 'upi');
    Utils.el('panel-card').classList.toggle('hidden', m !== 'credit' && m !== 'debit');
    Utils.el('panel-cash').classList.toggle('hidden', m !== 'cash');
  };
  form.querySelectorAll('input[name="method"]').forEach((r) => r.addEventListener('change', panels));
  panels();

  const btn = Utils.el('pay-btn');
  const label = btn.innerHTML;
  const errBox = Utils.el('pay-error');
  const fail = (msg) => { errBox.textContent = msg; errBox.classList.remove('hidden'); };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errBox.classList.add('hidden');
    const m = method();
    if (m === 'upi' && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(Utils.el('upi-id').value.trim())) {
      fail('Enter a valid UPI ID, for example name@bank.');
      return;
    }
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Processing…';

    setTimeout(() => {
      const reset = () => { btn.disabled = false; btn.innerHTML = label; };
      if ((m === 'credit' || m === 'debit') && Utils.el('sim-outcome').value === 'decline') {
        PaymentService.record(booking.id, m, 'Failed', booking.total);
        fail('Payment declined (simulation). Try another method.');
        Utils.toast('Payment declined.', 'error');
        reset();
        return;
      }
      // The room may have been taken while the customer was paying.
      if (BookingService.hasConflict(booking.roomId, booking.checkin, booking.checkout, booking.id)) {
        BookingService.update(booking.id, { status: 'Cancelled' });
        fail('Sorry, this room was just booked for these dates. Please search again.');
        reset();
        return;
      }
      const newId = PaymentService.complete(booking.id, m);
      booking = BookingService.getById(newId);
      showConfirmation(booking);
    }, 1500);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page === 'payment') initPayment();
});
