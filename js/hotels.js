/**
 * hotels.js — hotel data access (HotelService) and the UI for the
 * home, hotel listing and hotel detail pages.
 */
const HotelService = (() => {
  const approved = () => Storage.getHotels().filter((h) => h.status === 'approved');
  const getHotel = (id) => Storage.getHotels().find((h) => h.id === id) || null;
  const getRoom = (id) => Storage.getRooms().find((r) => r.id === id) || null;
  const roomsFor = (hotelId) => Storage.getRooms().filter((r) => r.hotelId === hotelId);

  const minPrice = (hotelId) => {
    const rooms = roomsFor(hotelId);
    const pool = rooms.some((r) => r.available) ? rooms.filter((r) => r.available) : rooms;
    return pool.length ? Math.min(...pool.map((r) => r.price)) : 0;
  };

  const cities = () => [...new Set(approved().map((h) => h.city))].sort();

  /** Reads the search state from the URL (city, dates, guests). */
  function readSearch() {
    const checkin = Utils.getParam('checkin') || '';
    const checkout = Utils.getParam('checkout') || '';
    const valid = checkin && checkout && checkout > checkin;
    return {
      city: Utils.getParam('city') || '',
      checkin: valid ? checkin : '',
      checkout: valid ? checkout : '',
      guests: Number(Utils.getParam('guests')) || 2
    };
  }

  /** Rooms in a hotel that can take this guest count on these dates. */
  function bookableRooms(hotelId, s) {
    return roomsFor(hotelId).filter((r) =>
      r.available && r.capacity >= s.guests &&
      (!s.checkin || typeof BookingService === 'undefined' || !BookingService.hasConflict(r.id, s.checkin, s.checkout))
    );
  }

  /** Status text for a single room under the current search. */
  function roomStatus(room, s) {
    if (!room.available) return { text: 'Unavailable', tone: 'danger' };
    if (room.capacity < s.guests) return { text: `Sleeps ${room.capacity}`, tone: 'warning' };
    if (s.checkin && typeof BookingService !== 'undefined' && BookingService.hasConflict(room.id, s.checkin, s.checkout)) {
      return { text: 'Booked for these dates', tone: 'danger' };
    }
    return { text: 'Available', tone: 'success' };
  }

  function hotelCard(h, s) {
    const e = Utils.escapeHtml;
    const params = [`id=${h.id}`];
    if (s.checkin) params.push(`checkin=${s.checkin}`, `checkout=${s.checkout}`);
    params.push(`guests=${s.guests}`);
    const dateBadge = s.checkin
      ? (bookableRooms(h.id, s).length ? Utils.badge('Rooms available', 'success') : Utils.badge('Sold out for dates', 'danger'))
      : '';
    return `
      <article class="hotel-card reveal">
        <div class="hotel-img">
          <img src="${h.cover}" alt="${e(h.name)}" loading="lazy">
          <span class="type-tag">${e(h.type)}</span>
        </div>
        <div class="hotel-body">
          <div class="hotel-head">
            <h3>${e(h.name)}</h3>
            <span class="score" title="Guest rating">${Number(h.rating).toFixed(1)}</span>
          </div>
          <p class="muted small">${e(h.area)}, ${e(h.city)} · ${h.reviewCount} reviews</p>
          <p class="amenity-line">${h.amenities.slice(0, 4).map((a) => `<span class="chip">${e(a)}</span>`).join('')}</p>
          <div class="room-status">${dateBadge}</div>
          <div class="hotel-foot">
            <div>
              <small class="muted">Starts at</small>
              <strong class="from-price">${Utils.formatMoney(minPrice(h.id))}</strong>
              <small class="muted">/ night</small>
            </div>
            <a class="btn btn-primary btn-sm" href="hotel.html?${params.join('&')}">View rooms</a>
          </div>
        </div>
      </article>`;
  }

  return { approved, getHotel, getRoom, roomsFor, minPrice, cities, readSearch, bookableRooms, roomStatus, hotelCard };
})();

/* ---------- Home page (index.html) ---------- */
function initHome() {
  const today = Utils.todayISO();
  const citySel = Utils.el('s-city');
  const ci = Utils.el('s-checkin');
  const co = Utils.el('s-checkout');
  const cities = HotelService.cities();

  citySel.innerHTML = cities.map((c) => `<option value="${Utils.escapeHtml(c)}">${Utils.escapeHtml(c)}</option>`).join('');
  ci.min = today; co.min = today;
  ci.addEventListener('change', () => { co.min = ci.value > today ? ci.value : today; });

  // Use current location button
  const locBtn = Utils.el('btn-locate');
  if (locBtn) {
    // Map of known city names to approximate lat/lng bounding boxes
    const CITY_COORDS = [
      { name: 'Mumbai',     lat: 19.08, lng: 72.88 },
      { name: 'Delhi',      lat: 28.61, lng: 77.21 },
      { name: 'Bengaluru',  lat: 12.97, lng: 77.59 },
      { name: 'Goa',        lat: 15.30, lng: 74.00 },
      { name: 'Jaipur',     lat: 26.91, lng: 75.79 },
      { name: 'Chennai',    lat: 13.08, lng: 80.27 },
      { name: 'Hyderabad',  lat: 17.39, lng: 78.49 },
      { name: 'Kolkata',    lat: 22.57, lng: 88.36 },
      { name: 'Pune',       lat: 18.52, lng: 73.86 },
      { name: 'Ahmedabad',  lat: 23.03, lng: 72.58 },
      { name: 'Udaipur',    lat: 24.58, lng: 73.68 },
      { name: 'Kochi',      lat: 9.93,  lng: 76.26 },
      { name: 'Varanasi',   lat: 25.32, lng: 83.00 }
    ];
    function nearestCity(lat, lng) {
      let best = null, bestDist = Infinity;
      CITY_COORDS.forEach((c) => {
        const d = Math.hypot(c.lat - lat, c.lng - lng);
        if (d < bestDist) { bestDist = d; best = c.name; }
      });
      return best;
    }
    locBtn.addEventListener('click', () => {
      if (!navigator.geolocation) { alert('Geolocation is not supported by your browser.'); return; }
      locBtn.disabled = true;
      locBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const city = nearestCity(pos.coords.latitude, pos.coords.longitude);
          if (city && citySel.querySelector(`option[value="${city}"]`)) {
            citySel.value = city;
          } else {
            alert('No hotels found near your location. Try selecting a city manually.');
          }
          locBtn.disabled = false;
          locBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
        },
        () => {
          alert('Could not detect your location. Please select a city manually.');
          locBtn.disabled = false;
          locBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
        },
        { timeout: 8000 }
      );
    });
  }

  Utils.el('city-chips').innerHTML = cities.map((c) => {
    const count = HotelService.approved().filter((h) => h.city === c).length;
    return `<a class="city-chip" href="hotels.html?city=${encodeURIComponent(c)}">
      <i class="fa-solid fa-location-dot"></i> ${Utils.escapeHtml(c)} <small>${count} hotels</small></a>`;
  }).join('');

  Utils.el('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = Utils.el('search-error');
    let msg = '';
    if (!ci.value || !co.value) msg = 'Please choose check-in and check-out dates.';
    else if (ci.value < today) msg = 'Check-in date cannot be in the past.';
    else if (co.value <= ci.value) msg = 'Check-out must be after check-in.';
    if (msg) { err.textContent = msg; err.classList.remove('hidden'); return; }
    err.classList.add('hidden');
    const qs = new URLSearchParams({
      city: citySel.value, checkin: ci.value, checkout: co.value, guests: Utils.el('s-guests').value
    });
    location.href = `hotels.html?${qs.toString()}`;
  });

  const featured = HotelService.approved().slice().sort((a, b) => b.rating - a.rating).slice(0, 6);
  Utils.el('featured-grid').innerHTML = featured.map((h) => HotelService.hotelCard(h, HotelService.readSearch())).join('');
  Utils.observeReveal(Utils.el('featured-grid'));
}

/* ---------- Hotel listing (hotels.html) ---------- */
function initHotelsPage() {
  const s0 = HotelService.readSearch();
  const ctl = {
    city: Utils.el('f-city'), checkin: Utils.el('f-checkin'), checkout: Utils.el('f-checkout'),
    guests: Utils.el('f-guests'), q: Utils.el('f-q'), price: Utils.el('f-price'),
    rating: Utils.el('f-rating'), type: Utils.el('f-type'), sort: Utils.el('f-sort'),
    onlyAvail: Utils.el('f-only-avail')
  };
  const all = HotelService.approved();
  const today = Utils.todayISO();

  ctl.city.innerHTML = '<option value="">All cities</option>' +
    HotelService.cities().map((c) => `<option value="${Utils.escapeHtml(c)}">${Utils.escapeHtml(c)}</option>`).join('');
  ctl.city.value = s0.city;
  ctl.checkin.min = today; ctl.checkout.min = today;
  ctl.checkin.value = s0.checkin; ctl.checkout.value = s0.checkout;
  ctl.guests.value = String(s0.guests);

  const amenities = [...new Set(all.flatMap((h) => h.amenities))].sort();
  Utils.el('f-amenities').innerHTML = amenities.map((a) =>
    `<label class="check"><input type="checkbox" value="${Utils.escapeHtml(a)}"> ${Utils.escapeHtml(a)}</label>`).join('');

  const maxStart = Math.max(...all.map((h) => HotelService.minPrice(h.id)), 1000);
  ctl.price.max = maxStart; ctl.price.step = 100; ctl.price.value = maxStart;

  const readAmenities = () => [...Utils.el('f-amenities').querySelectorAll('input:checked')].map((i) => i.value);

  function apply() {
    const s = {
      city: ctl.city.value,
      checkin: ctl.checkin.value && ctl.checkout.value > ctl.checkin.value ? ctl.checkin.value : '',
      checkout: ctl.checkin.value && ctl.checkout.value > ctl.checkin.value ? ctl.checkout.value : '',
      guests: Number(ctl.guests.value)
    };
    const q = ctl.q.value.trim().toLowerCase();
    const maxPrice = Number(ctl.price.value);
    const minRating = Number(ctl.rating.value) || 0;
    const wanted = readAmenities();
    Utils.el('price-value').textContent = `Up to ${Utils.formatMoney(maxPrice)}`;

    let list = all.filter((h) => {
      if (s.city && h.city !== s.city) return false;
      if (q && !`${h.name} ${h.area} ${h.city}`.toLowerCase().includes(q)) return false;
      if (h.rating < minRating) return false;
      if (ctl.type.value !== 'all' && h.type !== ctl.type.value) return false;
      if (!wanted.every((a) => h.amenities.includes(a))) return false;
      if (HotelService.minPrice(h.id) > maxPrice) return false;
      if (ctl.onlyAvail.checked && s.checkin && !HotelService.bookableRooms(h.id, s).length) return false;
      return true;
    });

    const sort = ctl.sort.value;
    if (sort === 'low') list.sort((a, b) => HotelService.minPrice(a.id) - HotelService.minPrice(b.id));
    else if (sort === 'high') list.sort((a, b) => HotelService.minPrice(b.id) - HotelService.minPrice(a.id));
    else list.sort((a, b) => b.rating - a.rating);

    Utils.el('results-title').textContent = s.city ? `Hotels in ${s.city}` : 'Hotels across all cities';
    Utils.el('results-count').textContent = `${list.length} propert${list.length === 1 ? 'y' : 'ies'} found`;
    Utils.el('results-note').textContent = s.checkin
      ? `Availability for ${Utils.formatDate(s.checkin)} → ${Utils.formatDate(s.checkout)}, ${s.guests} guest${s.guests > 1 ? 's' : ''}`
      : 'Choose dates to see live room availability.';

    const grid = Utils.el('hotels-grid');
    grid.innerHTML = list.length
      ? list.map((h) => HotelService.hotelCard(h, s)).join('')
      : '<div class="empty" style="grid-column:1/-1">No hotels match these filters. Try adjusting your search.</div>';
    Utils.observeReveal(grid);

    const params = new URLSearchParams();
    if (s.city) params.set('city', s.city);
    if (s.checkin) { params.set('checkin', s.checkin); params.set('checkout', s.checkout); }
    params.set('guests', s.guests);
    history.replaceState(null, '', `hotels.html?${params.toString()}`);
  }

  Object.values(ctl).forEach((node) => {
    if (node) node.addEventListener('input', apply);
  });
  ctl.checkin.addEventListener('change', () => { ctl.checkout.min = ctl.checkin.value || today; });
  Utils.el('f-amenities').addEventListener('change', apply);
  Utils.el('f-reset').addEventListener('click', () => {
    ctl.q.value = ''; ctl.rating.value = '0'; ctl.type.value = 'all'; ctl.sort.value = 'rating';
    ctl.price.value = maxStart; ctl.onlyAvail.checked = false;
    Utils.el('f-amenities').querySelectorAll('input').forEach((i) => { i.checked = false; });
    apply();
  });
  apply();
}

/* ---------- Hotel details (hotel.html) ---------- */
function initHotelPage() {
  const hotel = HotelService.getHotel(Utils.getParam('id'));
  if (!hotel || hotel.status !== 'approved') {
    Utils.el('hotel-content').innerHTML = '<div class="empty">This property could not be found. <a href="hotels.html">Browse all hotels</a></div>';
    return;
  }
  const e = Utils.escapeHtml;
  const s0 = HotelService.readSearch();
  const today = Utils.todayISO();

  document.title = `${hotel.name} | ${SITE.name}`;
  Utils.el('crumb-city').innerHTML = `<a href="hotels.html?city=${encodeURIComponent(hotel.city)}">${e(hotel.city)}</a>`;
  Utils.el('crumb-hotel').textContent = hotel.name;
  Utils.el('h-name').textContent = hotel.name;
  Utils.el('h-address').textContent = hotel.address;
  Utils.el('h-type').textContent = hotel.type;
  Utils.el('h-rating').textContent = Number(hotel.rating).toFixed(1);
  Utils.el('h-reviews').textContent = `${hotel.reviewCount} reviews`;
  Utils.el('h-desc').textContent = hotel.description;
  Utils.el('h-cover').src = hotel.cover;
  Utils.el('h-cover').alt = hotel.name;
  Utils.el('h-amenities').innerHTML = hotel.amenities.map((a) => `<li>${e(a)}</li>`).join('');

  const ci = Utils.el('d-checkin');
  const co = Utils.el('d-checkout');
  const guests = Utils.el('d-guests');
  ci.min = today; co.min = today;
  ci.value = s0.checkin; co.value = s0.checkout;
  guests.innerHTML = [1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n} guest${n > 1 ? 's' : ''}</option>`).join('');
  guests.value = String(s0.guests);

  function render() {
    const s = {
      checkin: ci.value && co.value > ci.value ? ci.value : '',
      checkout: ci.value && co.value > ci.value ? co.value : '',
      guests: Number(guests.value)
    };
    if (ci.value) co.min = ci.value > today ? ci.value : today;
    const nights = s.checkin ? Utils.nightsBetween(s.checkin, s.checkout) : 0;
    const dateNote = Utils.el('d-note');
    dateNote.textContent = s.checkin ? '' : 'Select your dates to check availability and see total prices.';

    const rooms = HotelService.roomsFor(hotel.id);
    Utils.el('room-count').textContent = `${rooms.length} room type${rooms.length > 1 ? 's' : ''}`;
    Utils.el('room-list').innerHTML = rooms.map((room) => {
      const st = HotelService.roomStatus(room, s);
      const bookable = st.tone === 'success' && !!s.checkin;
      const price = Utils.priceBreakdown(room.price, nights || 1);
      const priceLabel = s.checkin
        ? `<small class="muted">Stay total</small><strong>${Utils.formatMoney(price.total)}</strong><small class="muted">incl. tax · ${nights} night${nights > 1 ? 's' : ''}</small>`
        : `<small class="muted">per night</small><strong>${Utils.formatMoney(room.price)}</strong>`;
      const qs = `room=${room.id}&guests=${s.guests}` + (s.checkin ? `&checkin=${s.checkin}&checkout=${s.checkout}` : '');
      return `
        <article class="room-row reveal">
          <img src="${room.images[0]}" alt="${e(room.name)}" loading="lazy">
          <div class="room-info">
            <h3>${e(room.name)}</h3>
            <p class="muted small">${e(room.bedType)} · ${room.capacity} guests · ${e(room.size)}</p>
            <p>${room.facilities.map((f) => `<span class="chip">${e(f)}</span>`).join('')}</p>
            ${Utils.badge(st.text, st.tone)}
          </div>
          <div class="room-price">${priceLabel}</div>
          <div class="room-cta">
            ${bookable
              ? `<a class="btn btn-primary btn-sm" href="booking.html?${qs}">Book this room</a>`
              : `<button class="btn btn-outline btn-sm" disabled>${s.checkin ? 'Not available' : 'Select dates'}</button>`}
          </div>
        </article>`;
    }).join('');
    Utils.observeReveal(Utils.el('room-list'));

    const params = new URLSearchParams({ id: hotel.id, guests: s.guests });
    if (s.checkin) { params.set('checkin', s.checkin); params.set('checkout', s.checkout); }
    history.replaceState(null, '', `hotel.html?${params.toString()}`);
  }

  [ci, co, guests].forEach((n) => n.addEventListener('change', render));
  render();
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'index') initHome();
  if (page === 'hotels') initHotelsPage();
  if (page === 'hotel') initHotelPage();
});
