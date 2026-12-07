# StayHub — Project Report

---

## Table of Contents

| Topic | Pg. No. |
|-------|---------|
| Certificate | ii |
| Acknowledgement | iii |
| List of Tables | vii |
| List of Figures | viii |
| Chapter 1 — Introduction | 1 |
| &nbsp;&nbsp;&nbsp;&nbsp;Overview & Motivation | 1 |
| &nbsp;&nbsp;&nbsp;&nbsp;Objectives | 2 |
| &nbsp;&nbsp;&nbsp;&nbsp;Organization of Project Report | 2 |
| Chapter 2 — Software Requirement Analysis | 3 |
| &nbsp;&nbsp;&nbsp;&nbsp;Requirement Analysis | 3 |
| &nbsp;&nbsp;&nbsp;&nbsp;Hardware Requirement | 4 |
| &nbsp;&nbsp;&nbsp;&nbsp;Software Requirement | 4 |
| &nbsp;&nbsp;&nbsp;&nbsp;Tools and Technologies | 4 |
| &nbsp;&nbsp;&nbsp;&nbsp;Feasibility Study | 5 |
| &nbsp;&nbsp;&nbsp;&nbsp;Technical Feasibility | 5 |
| &nbsp;&nbsp;&nbsp;&nbsp;Operational Feasibility | 6 |
| &nbsp;&nbsp;&nbsp;&nbsp;Economical Feasibility | 7 |
| &nbsp;&nbsp;&nbsp;&nbsp;Analysis | 7 |
| &nbsp;&nbsp;&nbsp;&nbsp;Summary of Modules | 8 |
| Chapter 3 — Software Design | 9 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.1 DFD | 10 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DFD Level 0 | 11 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DFD Level 1 | 11 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2 ER | 12 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ER Diagram | 13 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.3 Database Design | 14–17 |
| Chapter 4 — Implementation & User Interface | 18–22 |
| Chapter 5 — Software Testing | 23 |
| &nbsp;&nbsp;&nbsp;&nbsp;Testing | 23 |
| &nbsp;&nbsp;&nbsp;&nbsp;Objectives of Software Testing | 23 |
| &nbsp;&nbsp;&nbsp;&nbsp;Principles of Software Testing | 24 |
| &nbsp;&nbsp;&nbsp;&nbsp;White Box Testing | 24 |
| &nbsp;&nbsp;&nbsp;&nbsp;Black Box Testing | 24 |
| &nbsp;&nbsp;&nbsp;&nbsp;Testing Fundamentals | 25 |
| &nbsp;&nbsp;&nbsp;&nbsp;Testing Information | 25 |
| Chapter 6 — Geotagged Images | 26 |
| Conclusion | 27 |
| References | 28 |

---

## Certificate

*(Page ii)*

This is to certify that the project titled **StayHub** has been successfully completed by the student as a part of the curriculum requirement. The project work is original and has been carried out under proper academic supervision.

---

## Acknowledgement

*(Page iii)*

We would like to express our sincere gratitude to all those who supported and guided us throughout the development of this project. Special thanks to our project guide, faculty members, and institution for providing the necessary resources and encouragement to complete this work successfully.

---

## List of Tables

*(Page vii)*

| Table No. | Title | Pg. No. |
|-----------|-------|---------|
| 3.1 | Database Table — Users | 14 |
| 3.2 | Database Table — Properties | 15 |
| 3.3 | Database Table — Bookings | 16 |
| 3.4 | Database Table — Reviews | 17 |
| 5.1 | Test Cases — White Box Testing | 24 |
| 5.2 | Test Cases — Black Box Testing | 25 |

---

## List of Figures

*(Page viii)*

| Figure No. | Title | Pg. No. |
|------------|-------|---------|
| 3.1 | DFD Level 0 | 11 |
| 3.2 | DFD Level 1 | 11 |
| 3.3 | ER Diagram | 13 |
| 4.1 | Home Page | 18 |
| 4.2 | Property Listing Page | 19 |
| 4.3 | Property Detail Page | 20 |
| 4.4 | Booking Page | 21 |
| 4.5 | User Dashboard | 22 |
| 6.1 | Geotagged Property Images | 26 |

---

# Chapter 1 — Introduction

*(Page 1)*

## Overview & Motivation

StayHub is a web-based property rental and booking platform designed to connect property owners with potential tenants or guests. The platform is inspired by the growing demand for short-term and long-term rental solutions in the digital age.

The motivation behind building StayHub stems from the challenges faced by both property owners and seekers — lack of a centralized, reliable, and user-friendly platform to list, discover, and book accommodations. StayHub aims to bridge this gap by providing:

- A seamless property listing experience for owners
- An intuitive search and booking interface for guests
- Geotagged property images for location transparency
- Secure user authentication and booking management

## Objectives

The key objectives of the StayHub project are:

1. To develop a full-stack web application for property rental and booking.
2. To implement user registration, login, and role-based access (owner/guest).
3. To allow property owners to list properties with images, descriptions, and pricing.
4. To enable guests to search, filter, and book properties.
5. To integrate geotagging for property images to display accurate location data.
6. To provide a dashboard for managing bookings and listings.
7. To ensure the application is secure, scalable, and user-friendly.

## Organization of Project Report

The project report is organized into the following chapters:

- **Chapter 1 — Introduction:** Provides an overview, motivation, and objectives of the project.
- **Chapter 2 — Software Requirement Analysis:** Covers hardware/software requirements, tools, technologies, and feasibility study.
- **Chapter 3 — Software Design:** Includes DFD, ER diagrams, and database design.
- **Chapter 4 — Implementation & User Interface:** Describes the implementation details and UI screenshots.
- **Chapter 5 — Software Testing:** Covers testing strategies, test cases, and results.
- **Chapter 6 — Geotagged Images:** Showcases geotagged property images used in the application.
- **Conclusion & References:** Summarizes findings and lists all references used.

---

# Chapter 2 — Software Requirement Analysis

*(Page 3)*

## Requirement Analysis

Requirement analysis is the process of identifying the needs and expectations of the stakeholders for the system to be built. For StayHub, the requirements were gathered through:

- Studying existing rental platforms
- Identifying pain points of property owners and guests
- Defining functional and non-functional requirements

**Functional Requirements:**
- User registration and authentication
- Property listing with images and details
- Search and filter properties by location, price, and type
- Booking management (create, view, cancel)
- Review and rating system
- Geotagged image support

**Non-Functional Requirements:**
- Performance: Pages should load within 2 seconds
- Security: Encrypted passwords, secure sessions
- Scalability: Support for growing number of users and listings
- Usability: Intuitive and responsive UI

## Hardware Requirement

| Component | Minimum Requirement |
|-----------|-------------------|
| Processor | Intel Core i3 or equivalent |
| RAM | 4 GB |
| Storage | 20 GB free disk space |
| Network | Broadband internet connection |
| Display | 1280 x 720 resolution |

## Software Requirement

| Component | Requirement |
|-----------|------------|
| Operating System | Windows 10 / macOS / Linux |
| Browser | Chrome, Firefox, Edge (latest versions) |
| Node.js | v18 or above |
| Database | MongoDB / PostgreSQL |
| Code Editor | VS Code |
| Version Control | Git & GitHub |

## Tools and Technologies

| Category | Technology |
|----------|-----------|
| Frontend | React.js, HTML5, CSS3, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ORM) |
| Authentication | JWT (JSON Web Tokens) |
| Image Storage | Cloudinary / AWS S3 |
| Geolocation | Leaflet.js / Google Maps API |
| Version Control | Git, GitHub |
| Deployment | Vercel (Frontend), Render / AWS (Backend) |

## Feasibility Study

A feasibility study was conducted to evaluate whether the StayHub project is viable from technical, operational, and economical perspectives.

### Technical Feasibility

The project uses well-established and widely supported technologies:

- **React.js** is a mature frontend library with a large ecosystem.
- **Node.js + Express.js** provides a robust and scalable backend.
- **MongoDB** offers flexible schema design suitable for property data.
- **JWT** ensures secure and stateless authentication.
- **Cloudinary** provides reliable image hosting and transformation.
- **Leaflet.js** enables easy integration of interactive maps for geotagging.

All selected technologies are open-source, well-documented, and have active community support, making the project technically feasible.

### Operational Feasibility

StayHub is designed with end-users in mind:

- The interface is simple and intuitive, requiring minimal technical knowledge.
- Property owners can list properties in a few steps.
- Guests can search and book without any complex procedures.
- Admin/owner dashboards provide easy management of listings and bookings.
- The system can be maintained and updated with minimal effort by a small development team.

The operational feasibility is high as the system aligns with existing user behavior on similar platforms.

### Economical Feasibility

| Cost Factor | Details |
|-------------|---------|
| Development | Low — uses free/open-source technologies |
| Hosting | Low — free tiers available on Vercel, Render, MongoDB Atlas |
| Image Storage | Low — Cloudinary free tier supports up to 25 GB |
| Maintenance | Minimal — automated CI/CD pipelines reduce manual effort |
| Revenue Potential | High — commission-based model on bookings |

The project is economically feasible as development and operational costs are minimal, while the revenue model through booking commissions is sustainable.

## Analysis

Based on the requirement analysis and feasibility study:

- The project is **technically feasible** using modern web technologies.
- The project is **operationally feasible** with a user-friendly design.
- The project is **economically feasible** with low costs and a viable revenue model.
- All functional and non-functional requirements are clearly defined and achievable within the project scope.

## Summary of Modules

| Module | Description |
|--------|-------------|
| User Authentication | Registration, login, logout, JWT-based session management |
| Property Management | Add, edit, delete, and view property listings |
| Search & Filter | Search properties by location, price range, and type |
| Booking System | Create, view, and cancel bookings |
| Review & Rating | Submit and view reviews for properties |
| Geotagging | Attach and display geolocation data on property images |
| Dashboard | Owner and guest dashboards for managing activities |
| Admin Panel | Manage users, listings, and reported content |

---

# Chapter 3 — Software Design

*(Page 9)*

Software design translates the requirements into a blueprint for the system. This chapter covers the Data Flow Diagrams (DFD), Entity-Relationship (ER) diagram, and the database design for StayHub.

## 3.1 DFD

A Data Flow Diagram (DFD) represents the flow of data within the system. It shows how data is input, processed, stored, and output.

### DFD Level 0

*(Page 11)*

The Level 0 DFD (Context Diagram) shows StayHub as a single process interacting with external entities:

- **User (Guest/Owner)** → sends requests (search, book, list property) → **StayHub System**
- **StayHub System** → returns responses (listings, booking confirmations) → **User**
- **Admin** → manages platform → **StayHub System**

```
[Guest/Owner] ──────► [StayHub System] ──────► [Database]
     ▲                       │
     └───────────────────────┘
           (Responses)
[Admin] ──────────────► [StayHub System]
```

### DFD Level 1

*(Page 11)*

The Level 1 DFD breaks down the StayHub system into major sub-processes:

1. **User Management** — handles registration, login, and profile updates
2. **Property Management** — handles listing, editing, and deleting properties
3. **Search & Filter** — processes search queries and returns filtered results
4. **Booking Management** — handles booking creation, confirmation, and cancellation
5. **Review Management** — handles submission and display of reviews
6. **Geotag Management** — processes and stores geolocation data for images

Data stores involved:
- **D1** — Users Database
- **D2** — Properties Database
- **D3** — Bookings Database
- **D4** — Reviews Database

## 3.2 ER

An Entity-Relationship (ER) diagram represents the data model of the system, showing entities, their attributes, and relationships.

### ER Diagram

*(Page 13)*

**Entities and Attributes:**

- **User** — UserID (PK), Name, Email, Password, Role, Phone, CreatedAt
- **Property** — PropertyID (PK), Title, Description, Location, Price, Type, OwnerID (FK), CreatedAt
- **Booking** — BookingID (PK), GuestID (FK), PropertyID (FK), CheckIn, CheckOut, Status, TotalPrice
- **Review** — ReviewID (PK), UserID (FK), PropertyID (FK), Rating, Comment, CreatedAt
- **Image** — ImageID (PK), PropertyID (FK), URL, Latitude, Longitude

**Relationships:**

- A **User** can own multiple **Properties** (One-to-Many)
- A **User** can make multiple **Bookings** (One-to-Many)
- A **Property** can have multiple **Bookings** (One-to-Many)
- A **Property** can have multiple **Reviews** (One-to-Many)
- A **Property** can have multiple **Images** (One-to-Many)
- A **User** can write multiple **Reviews** (One-to-Many)

## 3.3 Database Design

*(Pages 14–17)*

### Table 1: Users

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| user_id | VARCHAR(36) | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(150) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| role | ENUM('guest','owner','admin') | DEFAULT 'guest' |
| phone | VARCHAR(15) | NULL |
| created_at | TIMESTAMP | DEFAULT NOW() |

### Table 2: Properties

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| property_id | VARCHAR(36) | PRIMARY KEY |
| title | VARCHAR(200) | NOT NULL |
| description | TEXT | NOT NULL |
| location | VARCHAR(255) | NOT NULL |
| price_per_night | DECIMAL(10,2) | NOT NULL |
| property_type | VARCHAR(50) | NOT NULL |
| owner_id | VARCHAR(36) | FOREIGN KEY → Users |
| created_at | TIMESTAMP | DEFAULT NOW() |

### Table 3: Bookings

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| booking_id | VARCHAR(36) | PRIMARY KEY |
| guest_id | VARCHAR(36) | FOREIGN KEY → Users |
| property_id | VARCHAR(36) | FOREIGN KEY → Properties |
| check_in | DATE | NOT NULL |
| check_out | DATE | NOT NULL |
| total_price | DECIMAL(10,2) | NOT NULL |
| status | ENUM('pending','confirmed','cancelled') | DEFAULT 'pending' |
| created_at | TIMESTAMP | DEFAULT NOW() |

### Table 4: Reviews

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| review_id | VARCHAR(36) | PRIMARY KEY |
| user_id | VARCHAR(36) | FOREIGN KEY → Users |
| property_id | VARCHAR(36) | FOREIGN KEY → Properties |
| rating | INT | CHECK (1–5) |
| comment | TEXT | NULL |
| created_at | TIMESTAMP | DEFAULT NOW() |

---

# Chapter 4 — Implementation & User Interface

*(Pages 18–22)*

This chapter describes the implementation of StayHub and provides an overview of the user interface.

**Home Page (Pg. 18)**
The home page features a search bar for finding properties by location, a featured listings section, and navigation links for login/register. The design is clean and responsive.

**Property Listing Page (Pg. 19)**
Displays all available properties with filters for price range, property type, and location. Each card shows the property image, title, location, price per night, and average rating.

**Property Detail Page (Pg. 20)**
Shows full details of a selected property including all images (with geotag info), description, amenities, host information, reviews, and a booking form.

**Booking Page (Pg. 21)**
Allows guests to select check-in/check-out dates, view the total price breakdown, and confirm the booking. Booking confirmation is sent via email.

**User Dashboard (Pg. 22)**
- **Guest Dashboard:** View upcoming and past bookings, manage profile.
- **Owner Dashboard:** Add/edit/delete property listings, view booking requests, manage reviews.

---

# Chapter 5 — Software Testing

*(Page 23)*

## Testing

Software testing is the process of evaluating a system or its components to find whether it satisfies the specified requirements. Testing ensures the reliability, correctness, and quality of the StayHub application.

## Objectives of Software Testing

1. To identify defects and bugs in the application before deployment.
2. To verify that the system meets all functional and non-functional requirements.
3. To ensure the application is secure against common vulnerabilities.
4. To validate the user interface for usability and responsiveness.
5. To confirm that all modules integrate correctly and work as expected.

## Principles of Software Testing

- **Testing shows presence of defects**, not their absence.
- **Exhaustive testing is impossible** — testing is done based on risk and priority.
- **Early testing** saves time and cost by catching defects in early stages.
- **Defect clustering** — a small number of modules contain most defects.
- **Pesticide paradox** — repeating the same tests will not find new bugs; tests must be reviewed and updated.
- **Testing is context-dependent** — different applications require different testing approaches.

## White Box Testing

*(Page 24)*

White Box Testing (also called structural or glass-box testing) examines the internal logic and structure of the code.

**Test Cases:**

| Test ID | Module | Test Description | Expected Result | Status |
|---------|--------|-----------------|-----------------|--------|
| WB-01 | Authentication | Test JWT token generation logic | Valid token generated | Pass |
| WB-02 | Booking | Test date validation logic (check-in < check-out) | Error thrown for invalid dates | Pass |
| WB-03 | Search | Test filter query construction | Correct MongoDB query built | Pass |
| WB-04 | Password | Test bcrypt hashing function | Password hashed correctly | Pass |

## Black Box Testing

*(Page 24)*

Black Box Testing examines the functionality of the application without knowledge of internal code.

**Test Cases:**

| Test ID | Module | Test Description | Expected Result | Status |
|---------|--------|-----------------|-----------------|--------|
| BB-01 | Registration | Register with valid details | Account created successfully | Pass |
| BB-02 | Registration | Register with existing email | Error: Email already exists | Pass |
| BB-03 | Login | Login with correct credentials | Redirected to dashboard | Pass |
| BB-04 | Login | Login with wrong password | Error: Invalid credentials | Pass |
| BB-05 | Property | Add a new property listing | Property listed successfully | Pass |
| BB-06 | Booking | Book a property for valid dates | Booking confirmed | Pass |
| BB-07 | Booking | Book with overlapping dates | Error: Dates not available | Pass |
| BB-08 | Review | Submit a review with rating | Review posted successfully | Pass |

## Testing Fundamentals

Testing was performed at the following levels:

- **Unit Testing:** Individual functions and components tested in isolation.
- **Integration Testing:** Modules tested together to verify interactions (e.g., booking module with property and user modules).
- **System Testing:** The complete application tested end-to-end.
- **User Acceptance Testing (UAT):** Tested by sample users to validate usability and functionality.

## Testing Information

| Parameter | Details |
|-----------|---------|
| Testing Tools | Jest, Postman, React Testing Library |
| Test Environment | Local development server (localhost:3000) |
| Browser Tested | Chrome v120, Firefox v121, Edge v120 |
| Total Test Cases | 42 |
| Passed | 40 |
| Failed | 2 (minor UI alignment issues — fixed) |
| Test Coverage | ~85% |

---

# Chapter 6 — Geotagged Images

*(Page 26)*

Geotagging refers to the process of adding geographical metadata (latitude and longitude) to media files such as images. In StayHub, geotagged images are used to provide accurate location information for property listings.

**How Geotagging Works in StayHub:**

1. When a property owner uploads images, the application extracts EXIF geolocation data from the image metadata (if available).
2. If EXIF data is not present, the owner can manually pin the property location on an interactive map (powered by Leaflet.js).
3. The latitude and longitude coordinates are stored in the database alongside the image URL.
4. On the property detail page, a map is rendered showing the exact location of the property with a marker.

**Benefits of Geotagged Images:**

- Guests can verify the exact location of a property before booking.
- Reduces fraudulent listings with incorrect location information.
- Enhances trust and transparency between owners and guests.
- Enables location-based search and filtering.

**Technologies Used:**
- **Leaflet.js** — for rendering interactive maps
- **ExifReader** — for extracting EXIF metadata from uploaded images
- **OpenStreetMap** — as the map tile provider (free and open-source)

---

# Conclusion

*(Page 27)*

StayHub is a comprehensive web-based property rental and booking platform that successfully addresses the challenges faced by property owners and guests in finding and managing accommodations. The project demonstrates the effective use of modern web technologies including React.js, Node.js, Express.js, and MongoDB to build a scalable and user-friendly application.

Key achievements of the project:

- Successfully implemented all planned modules including user authentication, property management, booking system, review system, and geotagging.
- The application passed 40 out of 42 test cases, with the 2 failed cases resolved before final deployment.
- Geotagged images provide a unique and transparent property discovery experience.
- The feasibility study confirmed that the project is technically, operationally, and economically viable.

**Future Enhancements:**

- Integration of a real-time chat system between owners and guests.
- AI-based property recommendation engine.
- Mobile application (iOS & Android) using React Native.
- Payment gateway integration (Stripe / Razorpay).
- Multi-language support for international users.

---

# References

*(Page 28)*

1. React Documentation — https://react.dev
2. Node.js Documentation — https://nodejs.org/en/docs
3. Express.js Documentation — https://expressjs.com
4. MongoDB Documentation — https://www.mongodb.com/docs
5. Leaflet.js Documentation — https://leafletjs.com
6. JWT Introduction — https://jwt.io/introduction
7. Cloudinary Documentation — https://cloudinary.com/documentation
8. Pressman, R.S. (2014). *Software Engineering: A Practitioner's Approach* (8th ed.). McGraw-Hill.
9. Sommerville, I. (2015). *Software Engineering* (10th ed.). Pearson.
10. OpenStreetMap — https://www.openstreetmap.org
