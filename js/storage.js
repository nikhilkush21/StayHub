/**
 * storage.js — LocalStorage layer and seed data for StayHub.
 *
 * Collections: users, hotels, rooms, bookings, payments, currentUser.
 * Every module reads and writes data through these helpers.
 */
const Storage = (() => {
  const KEYS = {
    users: 'sh_users', hotels: 'sh_hotels', rooms: 'sh_rooms',
    bookings: 'sh_bookings', payments: 'sh_payments',
    currentUser: 'sh_currentUser', seeded: 'sh_seeded_v2'
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      console.error(`Storage: could not read "${key}"`, err);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Storage: could not write "${key}"`, err);
      return false;
    }
  }

  const uid = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

  /* ---------- Seed data ---------- */

  // [name, city, area, type, rating, basePrice, cover, amenities, description]
  const HOTEL_SEED = [
    ['Harbour View Hotel', 'Mumbai', 'Colaba', 'Hotel', 4.4, 3200, 1, ['Free Wi-Fi', 'Restaurant', 'AC', '24h Reception', 'Breakfast'], 'A calm hotel a short walk from the waterfront, with bright rooms and a rooftop cafe.'],
    ['Metro Stay Inn', 'Mumbai', 'Andheri East', 'Hostel', 3.9, 1400, 2, ['Free Wi-Fi', 'AC', '24h Reception', 'Laundry'], 'Budget-friendly beds and private rooms close to the metro line.'],
    ['Lotus Garden Resort', 'Goa', 'Calangute', 'Resort', 4.7, 5200, 3, ['Pool', 'Free Wi-Fi', 'Restaurant', 'Parking', 'Breakfast', 'Gym'], 'Palm-lined grounds, a large pool and a short stroll to the beach.'],
    ['Seaside Homestay', 'Goa', 'Anjuna', 'Homestay', 4.2, 2100, 4, ['Free Wi-Fi', 'Parking', 'Breakfast'], 'A family-run homestay with garden views and home-cooked breakfast.'],
    ['Capital Crown Hotel', 'Delhi', 'Connaught Place', 'Hotel', 4.3, 3800, 5, ['Free Wi-Fi', 'Restaurant', 'Gym', 'AC', '24h Reception', 'Parking'], 'Central location with business facilities and an all-day dining room.'],
    ['Old Town Guest House', 'Delhi', 'Karol Bagh', 'Guest house', 4.0, 1900, 6, ['Free Wi-Fi', 'AC', 'Breakfast'], 'A friendly guest house in a lively market area, ideal for short stays.'],
    ['Silicon Suites', 'Bengaluru', 'Whitefield', 'Hotel', 4.5, 3600, 1, ['Free Wi-Fi', 'Gym', 'Restaurant', 'Parking', 'AC', 'Pool'], 'Modern suites designed for business travellers near the tech parks.'],
    ['Garden City Stay', 'Bengaluru', 'Indiranagar', 'Homestay', 4.1, 2500, 4, ['Free Wi-Fi', 'Breakfast', 'Parking'], 'Quiet rooms in a leafy neighbourhood with easy access to cafes.'],
    ['Pink City Haveli', 'Jaipur', 'Old City', 'Guest house', 4.6, 2800, 2, ['Free Wi-Fi', 'Restaurant', 'Breakfast', 'AC', 'Rooftop'], 'A restored haveli with carved balconies, courtyards and rooftop dinners.'],
    ['Fort View Resort', 'Jaipur', 'Amer Road', 'Resort', 4.4, 4400, 5, ['Pool', 'Free Wi-Fi', 'Restaurant', 'Parking', 'Spa', 'Gym'], 'Resort rooms with views of the hill fort and a landscaped pool.'],
    ['Marina Bay Hotel', 'Chennai', 'Marina Beach', 'Hotel', 4.2, 3000, 3, ['Free Wi-Fi', 'Restaurant', 'AC', '24h Reception'], 'Sea-facing rooms and an easy walk to the marina promenade.'],
    ['Express Lodge', 'Chennai', 'Egmore', 'Hostel', 3.8, 1200, 6, ['Free Wi-Fi', 'AC', '24h Reception'], 'Clean, simple rooms close to the railway station.'],
    ['Heritage Palace Hotel', 'Mumbai', 'Fort', 'Hotel', 4.5, 4600, 5, ['Free Wi-Fi', 'Restaurant', 'Spa', 'Breakfast', 'Parking', 'AC'], 'Colonial-era architecture, a courtyard restaurant and a spa.'],
    ['Cyber Pearl Suites', 'Hyderabad', 'HITEC City', 'Hotel', 4.5, 3900, 1, ['Free Wi-Fi', 'Gym', 'Restaurant', 'Parking', 'AC', 'Pool'], 'Contemporary suites in the heart of the IT corridor with rooftop pool.'],
    ['Charminar Heritage Inn', 'Hyderabad', 'Old City', 'Guest house', 4.2, 2200, 2, ['Free Wi-Fi', 'AC', 'Breakfast', 'Rooftop'], 'A heritage inn steps from the iconic Charminar with traditional decor.'],
    ['Howrah Grand Hotel', 'Kolkata', 'Howrah', 'Hotel', 4.1, 2800, 3, ['Free Wi-Fi', 'Restaurant', 'AC', '24h Reception', 'Parking'], 'Classic hotel near the iconic bridge with river-view rooms.'],
    ['Park Street Homestay', 'Kolkata', 'Park Street', 'Homestay', 4.3, 1800, 4, ['Free Wi-Fi', 'Breakfast', 'AC'], 'Cosy rooms in the cultural heart of the city, close to cafes and galleries.'],
    ['Koregaon Park Retreat', 'Pune', 'Koregaon Park', 'Resort', 4.4, 3500, 5, ['Pool', 'Free Wi-Fi', 'Restaurant', 'Parking', 'Gym', 'Spa'], 'Boutique resort with lush gardens in Pune\'s most vibrant neighbourhood.'],
    ['Station Road Lodge', 'Pune', 'Shivajinagar', 'Hostel', 3.8, 1100, 6, ['Free Wi-Fi', 'AC', '24h Reception', 'Laundry'], 'Affordable, clean rooms a short walk from Pune railway station.'],
    ['Sabarmati Riverside Hotel', 'Ahmedabad', 'Ashram Road', 'Hotel', 4.3, 3100, 1, ['Free Wi-Fi', 'Restaurant', 'AC', '24h Reception', 'Parking'], 'Modern hotel on the riverfront with views of the Sabarmati promenade.'],
    ['Old Walled City Haveli', 'Ahmedabad', 'Manek Chowk', 'Guest house', 4.5, 2600, 2, ['Free Wi-Fi', 'Breakfast', 'AC', 'Rooftop'], 'A restored pol-house haveli inside the UNESCO-listed walled city.'],
    ['Lake Palace View', 'Udaipur', 'City Palace Road', 'Hotel', 4.7, 4800, 3, ['Free Wi-Fi', 'Restaurant', 'Pool', 'Spa', 'Breakfast', 'Parking'], 'Stunning lake views from every room, steps from the City Palace.'],
    ['Aravalli Homestay', 'Udaipur', 'Fateh Sagar', 'Homestay', 4.3, 2000, 4, ['Free Wi-Fi', 'Breakfast', 'Parking', 'Rooftop'], 'A peaceful family homestay with rooftop views of the Aravalli hills.'],
    ['Backwater Breeze Resort', 'Kochi', 'Fort Kochi', 'Resort', 4.6, 4200, 5, ['Pool', 'Free Wi-Fi', 'Restaurant', 'Parking', 'Breakfast', 'Spa'], 'A serene resort on the backwaters with traditional Kerala architecture.'],
    ['Spice Route Inn', 'Kochi', 'Mattancherry', 'Guest house', 4.1, 1900, 6, ['Free Wi-Fi', 'Breakfast', 'AC'], 'Charming rooms in the historic spice trading quarter near the Dutch Palace.'],
    ['Varanasi Ghat Hotel', 'Varanasi', 'Assi Ghat', 'Hotel', 4.2, 2700, 1, ['Free Wi-Fi', 'Restaurant', 'AC', 'Rooftop', 'Breakfast'], 'Wake up to Ganga views and evening aarti from the rooftop terrace.'],
    ['Banaras Haveli Stay', 'Varanasi', 'Dashashwamedh', 'Guest house', 4.0, 1600, 2, ['Free Wi-Fi', 'Breakfast', 'AC'], 'A traditional haveli tucked in the narrow lanes near the main ghat.']
  ];

  // Room templates: type, name, price multiplier, capacity, bed, size, facilities
  const ROOM_TEMPLATES = [
    { type: 'standard', name: 'Standard Room', mult: 1, capacity: 2, bed: 'Double Bed', size: '20 m²', facilities: ['Free Wi-Fi', 'AC', 'TV'] },
    { type: 'deluxe', name: 'Deluxe Room', mult: 1.5, capacity: 2, bed: 'King Bed', size: '30 m²', facilities: ['Free Wi-Fi', 'AC', 'Smart TV', 'Mini Fridge'] },
    { type: 'suite', name: 'Family Suite', mult: 2.4, capacity: 4, bed: '2 Queen Beds', size: '48 m²', facilities: ['Free Wi-Fi', 'AC', 'Living Area', 'Balcony'] }
  ];

  function buildSeed() {
    const hotels = [];
    const rooms = [];
    HOTEL_SEED.forEach((h, i) => {
      const [name, city, area, type, rating, base, cover, amenities, description] = h;
      const id = `H${String(i + 1).padStart(3, '0')}`;
      const reviewCount = 40 + ((i * 37) % 260);
      hotels.push({
        id, name, city, area, type, rating, reviewCount, amenities, description,
        address: `${area}, ${city}`,
        cover: `assets/images/hotel-${cover}.svg`,
        status: 'approved',
        ownerEmail: 'partner@example.com',
        createdAt: '2026-01-15T00:00:00.000Z'
      });
      ROOM_TEMPLATES.forEach((t, j) => {
        rooms.push({
          id: `${id}-R${j + 1}`, hotelId: id, name: t.name, type: t.type,
          price: Math.round((base * t.mult) / 50) * 50,
          capacity: t.capacity, bedType: t.bed, size: t.size, facilities: t.facilities,
          available: !(i === 2 && j === 2),       // one sold-out room for demo variety
          images: [`assets/images/room-${t.type}.svg`]
        });
      });
    });
    return { hotels, rooms };
  }

  const DEMO_USERS = [
    { id: 'U-ADMIN', name: 'Platform Admin', email: 'admin@example.com', phone: '9000000001', password: 'Admin@123', role: 'admin', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'U-PARTNER', name: 'Hotel Partner', email: 'partner@example.com', phone: '9000000002', password: 'Partner@123', role: 'partner', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'U-GUEST', name: 'Demo Traveller', email: 'guest@example.com', phone: '9000000003', password: 'Guest@123', role: 'customer', createdAt: '2026-01-01T00:00:00.000Z' }
  ];

  /** Seed once. Demo accounts are re-added by Auth.ensureDemoAccounts(). */
  function seedIfNeeded() {
    if (read(KEYS.seeded, false)) return;
    const seed = buildSeed();
    write(KEYS.hotels, seed.hotels);
    write(KEYS.rooms, seed.rooms);
    // Preserve any existing users but ensure demo accounts exist
    const existingUsers = read(KEYS.users, []);
    const merged = [...existingUsers];
    DEMO_USERS.forEach((d) => {
      if (!merged.some((u) => u.email === d.email)) merged.push(d);
    });
    write(KEYS.users, merged);
    write(KEYS.bookings, read(KEYS.bookings, []));
    write(KEYS.payments, read(KEYS.payments, []));
    write(KEYS.seeded, true);
  }

  return {
    KEYS, read, write, uid, seedIfNeeded, DEMO_USERS,
    getUsers: () => read(KEYS.users, []), saveUsers: (v) => write(KEYS.users, v),
    getHotels: () => read(KEYS.hotels, []), saveHotels: (v) => write(KEYS.hotels, v),
    getRooms: () => read(KEYS.rooms, []), saveRooms: (v) => write(KEYS.rooms, v),
    getBookings: () => read(KEYS.bookings, []), saveBookings: (v) => write(KEYS.bookings, v),
    getPayments: () => read(KEYS.payments, []), savePayments: (v) => write(KEYS.payments, v),
    getCurrentUser: () => read(KEYS.currentUser, null),
    setCurrentUser: (u) => write(KEYS.currentUser, u),
    clearCurrentUser: () => localStorage.removeItem(KEYS.currentUser)
  };
})();

Storage.seedIfNeeded();
