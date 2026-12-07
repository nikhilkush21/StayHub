# StayHub — Multi-Hotel Booking Platform

A frontend-only, OYO-style marketplace where travellers search hotels, homestays and resorts across cities, compare live room availability and book. Hotel partners list their properties and rooms, and an admin approves listings and monitors the platform. Built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. There is no framework, server or build step. Data is stored in the browser's LocalStorage.

## Roles

| Role      | What they can do |
|-----------|------------------|
| Traveller | Search by city and dates, filter and sort hotels, view rooms, book, pay, view and cancel bookings |
| Partner   | List a property (admin approval required), add room types, set prices and availability, confirm or cancel bookings for their property |
| Admin     | Approve or suspend properties, manage all bookings, view users, revenue by city and booking status |

## Features

- **Search**: city, check-in and check-out dates, and number of guests, with city shortcut chips
- **Listing**: filters for name or area, max price, minimum rating, property type, amenities and "rooms available for my dates"; sort by rating or price
- **Live availability**: each hotel shows "Rooms available" or "Sold out" for the chosen dates. Room status is computed from existing bookings.
- **Hotel page**: photo, amenities, description, room types with stay totals (tax included) and one-click booking
- **Booking rules**: no past dates, check-out after check-in, maximum 30 nights, guest capacity limits, and no overlapping bookings for the same room
- **Payment**: simulated UPI, credit card, debit card (with a success or decline switch) and pay at hotel. No card data is collected.
- **Booking IDs**: a temporary hold is created when the guest books, and a permanent `BK-` ID is issued on payment
- **Partner and admin dashboards** with stats, tables and CSS-drawn charts
- **Responsive design**, toast notifications, confirmation dialogs for destructive actions, and scroll animations

## Demo accounts

| Role      | Email               | Password     |
|-----------|---------------------|--------------|
| Traveller | guest@example.com   | Guest@123    |
| Partner   | partner@example.com | Partner@123  |
| Admin     | admin@example.com   | Admin@123    |

You can also create traveller or partner accounts from the Sign up page. A new partner property stays hidden until an admin approves it.

## Folder structure

```
stayhub/
├── index.html          Home: search, city shortcuts, top-rated hotels
├── hotels.html         Listing with filters and sorting
├── hotel.html          Hotel details and room availability
├── booking.html        Stay review and guest details
├── payment.html        Simulated payment and confirmation
├── my-bookings.html    Traveller bookings
├── login.html          Log in
├── register.html       Sign up (traveller or partner)
├── partner.html        Partner dashboard
├── admin.html          Admin dashboard
├── css/
│   ├── style.css       Theme and components
│   ├── responsive.css  Breakpoints
│   └── admin.css       Dashboard layout and charts
├── js/
│   ├── config.js       Site name, contact, currency, tax (edit to rebrand)
│   ├── storage.js      LocalStorage layer and seed data (13 hotels, 39 rooms)
│   ├── auth.js         Sign up, login, roles and route guards
│   ├── main.js         Utilities, toasts, dialogs, navbar
│   ├── hotels.js       HotelService, home, listing and hotel pages
│   ├── booking.js      BookingService (rules) and booking and bookings pages
│   ├── payment.js      Simulated payment flow
│   ├── partner.js      Partner dashboard
│   └── admin.js        Admin dashboard
├── assets/images/      Hotel and room illustrations (SVG)
└── tests/smoke-test.js End-to-end test (Node.js + jsdom)
```

## Running it

No installation is needed. Open `index.html` in a browser, or serve the folder (recommended):

```bash
cd stayhub
python3 -m http.server 8000
# visit http://localhost:8000
```

To run the end-to-end test:

```bash
npm install jsdom@24
node tests/smoke-test.js
```

## Customising

- **Branding and business settings**: edit `js/config.js` (name, contact details, currency, tax rate, maximum stay).
- **Seed hotels and rooms**: edit `HOTEL_SEED` and `ROOM_TEMPLATES` in `js/storage.js`. Clear the browser's LocalStorage (or the `sh_*` keys) to reseed.
- **Images**: replace the SVGs in `assets/images/` with photographs using the same file names, or change the paths in `storage.js`.

## Limitations (important before production use)

- **Security**: passwords are stored in plain text, and role checks run in the browser, so anyone can change LocalStorage to gain access. A real platform needs a backend with hashed passwords, server-side authorisation and a secure session.
- **Data is local**: bookings and listings exist only in the current browser. Partners and travellers on different devices will not see each other's data.
- **Payments are simulated**. Integrate a payment gateway on a server before taking real money.
- **Pending holds** block their dates until they are paid, cancelled or confirmed by a partner or admin. A production system would expire unpaid holds automatically.
- **Reviews** are represented by a static rating and count. A production system would store reviews from guests.
