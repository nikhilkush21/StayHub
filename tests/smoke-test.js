/**
 * smoke-test.js — end-to-end checks for StayHub using jsdom.
 * Run: npm install jsdom@24 && node tests/smoke-test.js
 */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const errors = [];
const store = {};                       // shared LocalStorage across page loads

function load(pageWithQuery) {
  const [page, query = ''] = pageWithQuery.split('?');
  const url = `file://${ROOT}/${page}` + (query ? '?' + query : '');
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8')
    .replace(/<link[^>]*(cdnjs|googleapis|gstatic)[^>]*>/g, '');
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(`[${page}] ${e.message}`));
  vc.on('error', (e) => errors.push(`[${page}] console.error ${e}`));
  const dom = new JSDOM(html, {
    url, runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      Object.defineProperty(window, 'localStorage', { configurable: true, value: {
        getItem: (k) => (k in store ? store[k] : null),
        setItem: (k, v) => { store[k] = String(v); },
        removeItem: (k) => { delete store[k]; }
      } });
      window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      window.HTMLElement.prototype.scrollIntoView = () => {};
      window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
      window.history.replaceState = () => {};
    }
  });
  return new Promise((res) => dom.window.addEventListener('load', () => res(dom)));
}

const tick = (ms = 50) => new Promise((r) => setTimeout(r, ms));
const $ = (dom, id) => dom.window.document.getElementById(id);
const fire = (dom, node, type = 'submit') => node.dispatchEvent(new dom.window.Event(type, { cancelable: true, bubbles: true }));
let failures = 0;
const check = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; };
const future = (n) => { const x = new Date(Date.now() + n * 86400000); return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const q = (checkin, checkout, guests = 2) => `checkin=${checkin}&checkout=${checkout}&guests=${guests}`;

(async () => {
  // 1. Seed data
  let dom = await load('index.html'); await tick();
  check('seed: 13 hotels created', JSON.parse(store.sh_hotels).length === 13);
  check('seed: 39 rooms created (3 per hotel)', JSON.parse(store.sh_rooms).length === 39);
  check('home: city chips rendered', $(dom, 'city-chips').querySelectorAll('.city-chip').length === 6);
  check('home: six featured hotels', $(dom, 'featured-grid').querySelectorAll('.hotel-card').length === 6);

  // 2. Search filters on listing page
  dom = await load('hotels.html?city=Goa&guests=2'); await tick();
  check('listing: city filter returns 2 Goa hotels', $(dom, 'hotels-grid').querySelectorAll('.hotel-card').length === 2);
  $(dom, 'f-rating').value = '4.5'; fire(dom, $(dom, 'f-rating'), 'input');
  check('listing: rating 4.5+ leaves only Lotus Garden Resort', $(dom, 'hotels-grid').querySelectorAll('.hotel-card').length === 1);
  $(dom, 'f-rating').value = '0'; fire(dom, $(dom, 'f-rating'), 'input');
  const pool = $(dom, 'f-amenities').querySelector('input[value="Pool"]');
  pool.checked = true; fire(dom, $(dom, 'f-amenities'), 'change');
  check('listing: amenity filter (Pool) keeps only resorts with pools', $(dom, 'hotels-grid').querySelectorAll('.hotel-card').length === 1);
  $(dom, 'f-reset').click();
  check('listing: reset restores all Goa hotels', $(dom, 'hotels-grid').querySelectorAll('.hotel-card').length === 2);
  $(dom, 'f-sort').value = 'high'; fire(dom, $(dom, 'f-sort'), 'input');
  check('listing: price high-to-low sort puts resort first', $(dom, 'hotels-grid').querySelector('h3').textContent === 'Lotus Garden Resort');

  // 3. Hotel details and room availability for dates
  dom = await load(`hotel.html?id=H001&${q(future(10), future(12))}`); await tick();
  check('hotel page: shows hotel name', $(dom, 'h-name').textContent === 'Harbour View Hotel');
  check('hotel page: three room types listed', $(dom, 'room-list').querySelectorAll('.room-row').length === 3);
  check('hotel page: bookable room has a Book link', !!$(dom, 'room-list').querySelector('a[href*="booking.html"]'));
  dom = await load(`hotel.html?id=H003&${q(future(10), future(12))}`); await tick();
  check('hotel page: unavailable room shows disabled button', $(dom, 'room-list').querySelectorAll('button[disabled]').length === 1);

  // 4. Guest signs in and books a room
  dom = await load('login.html'); await tick();
  $(dom, 'email').value = 'guest@example.com'; $(dom, 'password').value = 'Guest@123';
  fire(dom, $(dom, 'login-form')); await tick();
  check('login: traveller session saved', JSON.parse(store.sh_currentUser).role === 'customer');

  const ci = future(10), co = future(12);
  dom = await load(`booking.html?room=H001-R1&${q(ci, co)}`); await tick();
  check('booking: total = 3200 x 2 nights + 12% tax = ₹7,168', $(dom, 'sum-total').textContent === '₹7,168');
  check('booking: guest details prefilled from account', $(dom, 'b-email').value === 'guest@example.com');
  fire(dom, $(dom, 'b-form')); await tick(800);
  const hold = JSON.parse(store.sh_bookings)[0];
  check('booking: hold created as Pending', !!hold && hold.status === 'Pending' && hold.hotelName === 'Harbour View Hotel');

  // 5. Overlap prevention on the same room
  dom = await load(`hotel.html?id=H001&${q(future(11), future(13))}`); await tick();
  check('overlap: overlapping dates show room as booked', $(dom, 'room-list').textContent.includes('Booked for these dates') || $(dom, 'room-list').querySelectorAll('button[disabled]').length >= 1);
  dom = await load(`booking.html?room=H001-R1&${q(future(11), future(13))}`); await tick();
  fire(dom, $(dom, 'b-form')); await tick();
  check('overlap: booking form rejects conflicting dates', JSON.parse(store.sh_bookings).length === 1);

  // 6. Payment: decline, then UPI success creates BK- ID
  dom = await load(`payment.html?booking=${hold.id}`); await tick();
  check('payment: summary shows hotel name', $(dom, 'pay-hotel').textContent === 'Harbour View Hotel');
  $(dom, 'upi-id').value = 'bad'; fire(dom, $(dom, 'pay-form')); await tick();
  check('payment: invalid UPI rejected', !$(dom, 'pay-error').classList.contains('hidden'));
  $(dom, 'upi-id').value = 'guest@okbank'; fire(dom, $(dom, 'pay-form')); await tick(1700);
  const paid = JSON.parse(store.sh_bookings)[0];
  check('payment: status Confirmed and payment Paid', paid.status === 'Confirmed' && paid.paymentStatus === 'Paid');
  check('payment: permanent BK- ID issued', /^BK-/.test(paid.id));
  check('payment: confirmation visible', !$(dom, 'pay-confirmation').classList.contains('hidden'));

  // 7. My bookings
  dom = await load('my-bookings.html'); await tick();
  check('my-bookings: booking listed with hotel name', $(dom, 'mb-body').textContent.includes('Harbour View Hotel'));
  check('my-bookings: cancel available before check-in', !!$(dom, 'mb-body').querySelector('[data-cancel]'));

  // 8. Partner onboarding and approval flow
  dom = await load('register.html'); await tick();
  $(dom, 'role').value = 'partner'; $(dom, 'name').value = 'New Owner'; $(dom, 'email').value = 'owner@example.com';
  $(dom, 'phone').value = '9876543210'; $(dom, 'password').value = 'Owner@123'; $(dom, 'confirm').value = 'Owner@123';
  fire(dom, $(dom, 'register-form')); await tick(950);
  check('register: partner account created with partner role', JSON.parse(store.sh_users).some((u) => u.email === 'owner@example.com' && u.role === 'partner'));

  dom = await load('login.html'); await tick();
  $(dom, 'email').value = 'owner@example.com'; $(dom, 'password').value = 'Owner@123';
  fire(dom, $(dom, 'login-form')); await tick();
  dom = await load('partner.html'); await tick();
  check('partner: new owner sees no properties yet', $(dom, 'ps-hotels').textContent === '0');
  $(dom, 'p-add-hotel-btn').click();
  $(dom, 'p-name').value = 'Lakeside Cottage'; $(dom, 'p-city').value = 'Jaipur'; $(dom, 'p-area').value = 'Lake Road';
  $(dom, 'p-amenities').value = 'Free Wi-Fi, Parking'; $(dom, 'p-desc').value = 'A quiet cottage beside the lake with garden seating.';
  fire(dom, $(dom, 'p-hotel-form')); await tick();
  check('partner: property submitted as pending', JSON.parse(store.sh_hotels).some((h) => h.name === 'Lakeside Cottage' && h.status === 'pending'));
  const newHotel = JSON.parse(store.sh_hotels).find((h) => h.name === 'Lakeside Cottage');
  $(dom, 'p-room-hotel').value = newHotel.id;
  $(dom, 'pr-name').value = 'Cottage Room'; $(dom, 'pr-price').value = '2500'; $(dom, 'pr-capacity').value = '2';
  $(dom, 'pr-bed').value = 'Queen Bed'; $(dom, 'pr-facilities').value = 'Free Wi-Fi, AC';
  fire(dom, $(dom, 'p-room-form')); await tick();
  check('partner: room type added to new property', JSON.parse(store.sh_rooms).some((r) => r.hotelId === newHotel.id));

  // 9. Before approval the property must be hidden from public search
  dom = await load('hotels.html?city=Jaipur'); await tick();
  check('search: pending property hidden from public results', !$(dom, 'hotels-grid').textContent.includes('Lakeside Cottage'));

  // 9b. Admin approves the property and sees revenue
  dom = await load('login.html'); await tick();
  $(dom, 'email').value = 'admin@example.com'; $(dom, 'password').value = 'Admin@123';
  fire(dom, $(dom, 'login-form')); await tick();
  dom = await load('admin.html'); await tick();
  check('admin: revenue shows the paid booking', $(dom, 'as-revenue').textContent === '₹7,168');
  check('admin: one property pending approval', $(dom, 'as-pending').textContent === '1');
  const approve = $(dom, 'a-hotels-body').querySelector('[data-h="approve"]');
  approve.click(); await tick();
  dom = await load('hotels.html?city=Jaipur'); await tick();
  check('admin: property appears in public search after approval', $(dom, 'hotels-grid').textContent.includes('Lakeside Cottage'));
  check('admin: approving makes property live', JSON.parse(store.sh_hotels).find((h) => h.id === newHotel.id).status === 'approved');

  // 10. Access control
  dom = await load('login.html'); await tick();
  $(dom, 'email').value = 'guest@example.com'; $(dom, 'password').value = 'Guest@123';
  fire(dom, $(dom, 'login-form')); await tick();
  dom = await load('partner.html'); await tick();
  check('access: traveller blocked from partner dashboard', $(dom, 'ps-hotels').textContent === '0' && $(dom, 'p-hotels-body').innerHTML === '');

  const real = errors.filter((e) => !e.includes('Not implemented: navigation'));
  console.log(`\nUnexpected script errors: ${real.length}`);
  real.slice(0, 10).forEach((e) => console.log('  ' + e));
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
