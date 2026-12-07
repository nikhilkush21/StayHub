# StayHub
### A Hotel Booking Web Application

---

## Table of Contents

| Topic | | Pg. No. |
|---|---|---|
| Certificate | | ii |
| Acknowledgement | | iii |
| List of Tables | | vii |
| List of Figures | | viii |
| **Chapter 1** | **Introduction** | **1** |
| | Overview & Motivation | 1 |
| | Objectives | 2 |
| | Organization of Project Report | 2 |
| **Chapter 2** | **Software Requirement Analysis** | **3** |
| | Requirement Analysis | 3 |
| | Hardware Requirement | 4 |
| | Software Requirement | 4 |
| | Tools and Technologies | 4 |
| | Feasibility Study | 5 |
| | Technical Feasibility | 5 |
| | Operational Feasibility | 6 |
| | Economical Feasibility | 7 |
| | Analysis | 7 |
| | Summary of Modules | 8 |
| **Chapter 3** | **Software Design** | **9** |
| 3.1 | DFD | 10 |
| | DFD Level 0 | 11 |
| | DFD Level 1 | 11 |
| 3.2 | ER | 12 |
| | ER Diagram | 13 |
| 3.3 | Database Design | 14–17 |
| **Chapter 4** | **Implementation & User Interface** | **18–22** |
| **Chapter 5** | **Software Testing** | **23** |
| | Testing | 23 |
| | Objectives of Software Testing | 23 |
| | Principles of Software Testing | 24 |
| | White Box Testing | 24 |
| | Black Box Testing | 24 |
| | Testing Fundamentals | 25 |
| | Testing Information | 25 |
| **Chapter 6** | **Geotagged Images** | **26** |
| **Conclusion** | | **27** |
| **References** | | **28** |

---

## Chapter 1 — Introduction

### Overview & Motivation
StayHub is a frontend hotel booking web application that allows travellers to search, compare, and book hotels, homestays, and resorts across major cities in India. The platform bridges the gap between property owners (partners) and guests by providing a seamless, transparent booking experience — with live availability, upfront pricing including taxes, and easy cancellation.

The motivation behind StayHub is to simplify the hotel discovery and reservation process for everyday travellers while giving property owners a self-service dashboard to manage their listings, rooms, and bookings.

### Objectives
- Enable users to search hotels by city, check-in/check-out dates, and number of guests.
- Provide a role-based system for customers, hotel partners, and platform admins.
- Allow partners to list properties, manage rooms, and track reservations.
- Support online payment simulation with booking confirmation and cancellation workflows.
- Deliver a responsive, accessible UI that works across devices.

### Organization of Project Report
The report is organized into six chapters covering introduction, requirements, design, implementation, testing, and geotagged images, followed by a conclusion and references.

---

## Chapter 2 — Software Requirement Analysis

### Requirement Analysis
StayHub requires a system that supports three user roles — **Customer**, **Partner**, and **Admin** — each with distinct access levels and workflows:
- Customers search hotels, make bookings, and manage reservations.
- Partners list properties, manage rooms and pricing, and view booking reports.
- Admins oversee all users, hotels, and bookings on the platform.

### Hardware Requirement
| Component | Minimum Requirement |
|---|---|
| Processor | Intel Core i3 or equivalent |
| RAM | 4 GB |
| Storage | 500 MB free disk space |
| Display | 1280 × 720 resolution |
| Network | Broadband internet connection |

### Software Requirement
| Component | Requirement |
|---|---|
| Operating System | Windows 10 / macOS / Linux |
| Browser | Chrome 90+, Firefox 88+, Edge 90+ |
| Code Editor | VS Code (recommended) |
| Runtime | No server required (runs in browser) |

### Tools and Technologies
| Tool / Technology | Purpose |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Styling, layout (Flexbox/Grid), responsive design |
| JavaScript (ES6+) | Application logic, DOM manipulation |
| LocalStorage API | Client-side data persistence (users, hotels, bookings) |
| Font Awesome 6 | Icons throughout the UI |
| Google Fonts | Typography (Inter, Playfair Display) |
| Geolocation API | Detect user's city for hotel search |

### Feasibility Study

#### Technical Feasibility
StayHub is built entirely with HTML, CSS, and vanilla JavaScript — no backend server or database is required. All data is stored in the browser's LocalStorage. This makes the project technically feasible to develop, run, and demonstrate on any modern device with a web browser, without any infrastructure setup.

#### Operational Feasibility
The application is intuitive and requires no installation. Users can access it by opening `index.html` in a browser. The role-based interface ensures each user type (customer, partner, admin) sees only relevant features, reducing complexity and improving usability.

#### Economical Feasibility
Since StayHub uses no paid APIs, frameworks, or hosting services, the development and deployment cost is effectively zero. All libraries used (Font Awesome, Google Fonts) are loaded via free CDNs. This makes the project highly economical for academic and demonstration purposes.

### Analysis
The system was analyzed using use-case modeling and data flow analysis. Key entities identified are: **User**, **Hotel**, **Room**, **Booking**, and **Payment**. The platform supports the full booking lifecycle — from search and selection to payment and cancellation.

### Summary of Modules

| Module | Description |
|---|---|
| Authentication (`auth.js`) | Registration, login, logout, role-based access guards |
| Storage (`storage.js`) | LocalStorage CRUD layer with seed data for hotels and rooms |
| Hotel Search (`hotels.js`) | Filter hotels by city, type, amenities, price, and rating |
| Booking (`booking.js`) | Reservation creation, validation, conflict detection, cancellation |
| Payment (`payment.js`) | Simulated payment flow; updates booking and payment status |
| Partner Dashboard (`partner.js`) | Property listing, room management, booking overview for partners |
| Admin Panel (`admin.js`) | Platform-wide management of users, hotels, and bookings |
| UI Utilities (`main.js`) | Toast notifications, confirmation dialogs, navbar, scroll-reveal |
| Configuration (`config.js`) | Site-wide settings: name, currency, tax rate, locale |

---

## Chapter 3 — Software Design

### 3.1 DFD

#### DFD Level 0
The Level 0 DFD (Context Diagram) shows StayHub as a single process interacting with three external entities:
- **Customer** — searches hotels, makes bookings, processes payments.
- **Partner** — lists properties, manages rooms and bookings.
- **Admin** — manages all platform data.

#### DFD Level 1
The Level 1 DFD decomposes the system into the following major processes:
1. User Authentication
2. Hotel Search & Listing
3. Room Selection & Booking
4. Payment Processing
5. Booking Management
6. Admin & Partner Dashboard

### 3.2 ER

#### ER Diagram
The Entity-Relationship diagram includes the following entities and relationships:

| Entity | Key Attributes |
|---|---|
| User | id, name, email, phone, password, role |
| Hotel | id, name, city, area, type, rating, status, ownerEmail |
| Room | id, hotelId, name, type, price, capacity, bedType, available |
| Booking | id, hotelId, roomId, customerEmail, checkin, checkout, total, status |
| Payment | id, bookingId, amount, method, status, paidAt |

**Relationships:**
- A **User** (partner) owns one or more **Hotels**.
- A **Hotel** has one or more **Rooms**.
- A **User** (customer) creates one or more **Bookings**.
- A **Booking** belongs to one **Room**.
- A **Booking** has one **Payment**.

### 3.3 Database Design

Since StayHub is a frontend-only application, data is persisted using the browser's **LocalStorage** with the following collection keys:

| Key | Collection | Description |
|---|---|---|
| `sh_users` | Users | All registered users including demo accounts |
| `sh_hotels` | Hotels | Hotel listings with city, type, rating, amenities |
| `sh_rooms` | Rooms | Room details linked to hotels by `hotelId` |
| `sh_bookings` | Bookings | All reservations with status and payment info |
| `sh_payments` | Payments | Payment records linked to bookings |
| `sh_currentUser` | Session | Currently logged-in user session object |
| `sh_seeded_v2` | Flag | Prevents re-seeding on subsequent page loads |

**Demo Accounts (seeded on first load):**

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Partner | partner@example.com | Partner@123 |
| Customer | guest@example.com | Guest@123 |

---

## Chapter 4 — Implementation & User Interface

StayHub consists of the following pages:

| Page | File | Description |
|---|---|---|
| Home | `index.html` | Hero search, featured hotels, trust signals |
| Find Hotels | `hotels.html` | Filterable hotel listing with search results |
| Hotel Detail | `hotel.html` | Hotel info, amenities, and room cards |
| Booking | `booking.html` | Guest details form and price summary |
| Payment | `payment.html` | Payment method selection and confirmation |
| My Bookings | `my-bookings.html` | Customer's booking history with cancel option |
| Login | `login.html` | Email/password login form |
| Register | `register.html` | New account registration (customer or partner) |
| Partner Dashboard | `partner.html` | Property and room management for partners |
| Admin Panel | `admin.html` | Platform-wide management for admins |

**Key UI Features:**
- Responsive layout using CSS Grid and Flexbox, with a dedicated `responsive.css`.
- Scroll-reveal animations using IntersectionObserver.
- Toast notifications for all user actions.
- Confirmation dialogs before destructive actions (e.g., cancellation).
- City auto-detect via the browser Geolocation API.
- Tax (12%) calculated and displayed transparently at checkout.

---

## Chapter 5 — Software Testing

### Testing
StayHub was tested using both manual and automated approaches to verify functional correctness, UI behaviour, and edge cases across all modules.

### Objectives of Software Testing
- Verify that all user flows (register, login, search, book, pay, cancel) work correctly.
- Ensure role-based access control prevents unauthorized access.
- Validate form inputs and display appropriate error messages.
- Confirm booking conflict detection prevents double-booking.

### Principles of Software Testing
- Testing is performed to find defects, not to prove correctness.
- Early testing was applied during development of each module.
- Tests cover both expected (happy path) and unexpected (edge case) inputs.
- Defect clustering was observed primarily in date validation and role-guard logic.

### White Box Testing
White box testing was applied to internal logic in:
- `BookingService.validateStay()` — date range checks, capacity limits, conflict detection.
- `Auth.register()` — field validation rules (email format, phone pattern, password strength).
- `Storage.read()` / `Storage.write()` — error handling for malformed LocalStorage data.
- `Utils.nightsBetween()` — correct night count calculation across month boundaries.

### Black Box Testing
Black box testing was performed on the UI without knowledge of internal implementation:
- Search form: empty fields, past dates, check-out before check-in.
- Booking form: invalid phone, mismatched guest count vs room capacity.
- Login: wrong password, unregistered email.
- Admin panel: approving/rejecting hotels, cancelling bookings.

### Testing Fundamentals
| Test Type | Scope |
|---|---|
| Unit Testing | Individual JS functions (validation, price calculation) |
| Integration Testing | Module interactions (auth → booking → payment) |
| UI Testing | Form submissions, navigation, responsive layout |
| Regression Testing | Re-testing after bug fixes |

### Testing Information
A smoke test suite is located at `tests/smoke-test.js`. It covers:
- Storage read/write operations.
- User registration and login flows.
- Booking creation and cancellation.
- Payment status updates.

---

## Chapter 6 — Geotagged Images

StayHub integrates the browser's **Geolocation API** to enhance the hotel search experience. When a user clicks the location icon on the search form, the browser requests the user's current coordinates. These coordinates are reverse-mapped to the nearest supported city, which is then auto-selected in the city dropdown.

This feature allows travellers to instantly find hotels near their current location without manually selecting a city, improving the speed and convenience of the booking process.

All hotel and room images are stored as SVG assets under `assets/images/` and are referenced by hotels and rooms in the seeded dataset.

---

## Conclusion

StayHub demonstrates a complete hotel booking platform built entirely on frontend web technologies. It covers the full guest journey — from hotel discovery and room selection to payment and booking management — while also providing dedicated dashboards for hotel partners and platform administrators.

The project highlights practical applications of HTML5, CSS3, and JavaScript including LocalStorage-based data persistence, role-based access control, form validation, and responsive UI design. It serves as a strong foundation that can be extended with a real backend, database, and payment gateway for production use.

---

## References

1. MDN Web Docs — HTML, CSS, JavaScript, LocalStorage API: https://developer.mozilla.org
2. Font Awesome Icons: https://fontawesome.com
3. Google Fonts: https://fonts.google.com
4. W3Schools Web Tutorials: https://www.w3schools.com
5. JavaScript: The Good Parts — Douglas Crockford, O'Reilly Media
6. Responsive Web Design — Ethan Marcotte, A Book Apart
7. Web Content Accessibility Guidelines (WCAG) 2.1: https://www.w3.org/WAI/WCAG21/
8. Browser Geolocation API — W3C Specification: https://www.w3.org/TR/geolocation/
