# VyBora — Event Ticket Booking System

A full-stack, production-quality **Event Ticket Booking System** built with **Node.js, TypeScript, Express.js, MongoDB/Mongoose, React, Vite, Tailwind CSS, and Framer Motion**. Designed with a vibrant, modern event-discovery interface, atomic seat reservation to prevent overselling, role-based access control (`USER` & `ADMIN`), and automated backend and frontend test suites.

---

## Problem Statement

Live event platforms often suffer from two critical failure modes: **race conditions that oversell limited seats** when multiple users book simultaneously, and **weak separation between public browsing, customer booking ownership, and admin capacity management**. VyBora solves this with atomic conditional MongoDB seat reservations, booking-time price snapshots, owner-locked pre-event cancellations, and strict backend JWT + role-based authorization.

---

## Main Features

### Event Discovery & User Experience
- **Landing Page**: Hero section with integrated search bar, floating real-world event photography, popular category cards, featured spotlight events, trending events, and upcoming events.
- **Advanced Search & Filtering**: Filter upcoming events by keyword (name/venue/event code), venue, category, date range, and ticket price bounds with debounced input, sorting, and pagination.
- **Event Details & Live Pricing**: Full event banner, venue/schedule metadata, live seat availability bar, ticket quantity selector, real-time total price calculation, and automatic disablement for sold-out or past events.
- **Atomic Ticket Booking Engine**: Conditional atomic MongoDB seat decrement prevents overselling under concurrent requests, snapshots `ticketPriceAtBooking`, and records `CONFIRMED` bookings.
- **Booking Management & Pre-Event Cancellation**: View all personal bookings (`GET /api/bookings/me`) and cancel eligible `CONFIRMED` bookings before the event starts with confirmation dialogs and atomic seat restoration.

### Security & Administration
- **JWT Authentication & RBAC**: `bcrypt` password hashing, signed JWT bearer tokens, public registration locked to `USER` role, and backend-enforced `ADMIN` guards.
- **Admin Dashboard**: KPI overview (total/upcoming/past events, confirmed/cancelled bookings, confirmed ticket revenue, seat utilization), full Event CRUD (Create, Edit, Delete with confirmation dialog), **Add Seats** capacity modal, and Bookings Monitor.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js, TypeScript, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `zod`, `cors`, `dotenv` |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React, Framer Motion |
| **Testing** | Jest, Supertest, ts-jest, React Testing Library, `@testing-library/user-event` |
| **Tooling** | ESLint, Prettier, Docker / Docker Compose (optional) |

---

## Architecture Overview

The backend follows a **layered SOLID architecture**:
- **Routes (`backend/src/routes/`)**: Maps HTTP endpoints to auth/role guards and Zod validation middleware.
- **Middleware (`backend/src/middleware/`)**: JWT authentication (`authenticate`), RBAC (`authorizeRoles`), Zod schema validation (`validateRequest`), and centralized error handling (`errorHandler`).
- **Controllers (`backend/src/controllers/`)**: Thin HTTP handlers translating requests into service calls.
- **Services (`backend/src/services/`)**: Encapsulates business rules—atomic conditional updates (`EventModel.findOneAndUpdate`) for oversell-safe seat reservation, compensating rollback on write failure, atomic status transition on cancellation (`CONFIRMED -> CANCELLED`), and seat invariants during admin capacity updates.
- **Models (`backend/src/models/`)**: Mongoose schemas (`User`, `Event`, `Booking`) with unique indexes and schema validation.

The frontend uses **React Context (`AuthContext`, `ToastContext`)**, a centralized **Axios client** with bearer token injection, route guards (`ProtectedRoute`), and responsive Tailwind + Framer Motion UI components.

---

## Database Design

VyBora persists data in **MongoDB** across three Mongoose collections:

1. **`User`**: `name`, `email` (unique lowercase index), `passwordHash` (`select: false`, bcrypt), `role` (`USER` | `ADMIN`, default `USER`), timestamps.
2. **`Event`**: `eventCode` (unique uppercase index), `name`, `description`, `venue`, `category`, `dateTime`, `price`, `totalSeats`, `availableSeats` (`0 <= availableSeats <= totalSeats`), `imageUrl`, `isFeatured`, timestamps, plus compound/text indexes for search and filtering.
3. **`Booking`**: `user` (ref `User`), `event` (ref `Event`), `tickets` (integer >= 1), `ticketPriceAtBooking`, `totalAmount`, `status` (`CONFIRMED` | `CANCELLED`), `bookedAt`, `cancelledAt`, timestamps.

---

## Folder Structure

```text
VyBora/
├── .gitignore
├── README.md
├── docker-compose.yml
├── docs/
│   ├── screenshots/
│   ├── security-audit.md
│   └── test-report.md
├── prompts/
│   ├── README.md
│   └── conversation-transcript.jsonl
├── backend/
│   ├── .env.example
│   ├── Dockerfile
│   ├── eslint.config.mjs
│   ├── jest.config.cjs
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── tests/
│       │   ├── setup/
│       │   ├── unit/
│       │   └── integration/
│       ├── types/
│       ├── utils/
│       └── validators/
└── frontend/
    ├── .env.example
    ├── Dockerfile
    ├── eslint.config.mjs
    ├── index.html
    ├── jest.config.cjs
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vercel.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── assets/
        ├── components/
        ├── context/
        ├── hooks/
        ├── layouts/
        ├── pages/
        ├── services/
        ├── styles/
        ├── tests/
        ├── types/
        └── utils/
```

---

## Database Setup

This application requires a persistent **MongoDB** instance (no in-memory database is used).

1. **Local MongoDB**: Install MongoDB Community Server (or run `docker compose up -d mongo`) so MongoDB listens on `mongodb://127.0.0.1:27017`.
2. **MongoDB Atlas**: Create a cluster on MongoDB Atlas and use separate database names for development (`vybora_event_booking`) and testing (`vybora_event_booking_test`).

---

## Environment Variables

### Backend (`backend/.env` — copy from `backend/.env.example`)
| Variable | Description | Default / Example |
| --- | --- | --- |
| `PORT` | Express HTTP port | `5000` |
| `NODE_ENV` | Environment (`development`, `test`, `production`) | `development` |
| `MONGODB_URI` | MongoDB URI for runtime & seeding | `mongodb://127.0.0.1:27017/vybora_event_booking` |
| `MONGODB_TEST_URI` | Dedicated MongoDB URI for Jest tests | `mongodb://127.0.0.1:27017/vybora_event_booking_test` |
| `JWT_SECRET` | Secret key for signing JWTs (min 16 chars) | `replace_with_a_strong_random_secret` |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin(s) | `http://localhost:5173` |
| `BCRYPT_SALT_ROUNDS` | bcrypt hashing cost factor | `10` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Optional env credentials for seeding an admin user | — |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | Optional env credentials for seeding a demo user | — |

### Frontend (`frontend/.env` — copy from `frontend/.env.example`)
| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api` |

---

## Backend Setup Instructions

```bash
cd backend
cp .env.example .env
npm install
npm run seed        # Seeds 8 realistic upcoming events into MongoDB
npm run dev         # Starts Express server on http://localhost:5000
```

Production build:
```bash
npm run build
npm start
```

---

## Frontend Setup Instructions

```bash
cd frontend
cp .env.example .env
npm install
npm run dev         # Starts Vite dev server on http://localhost:5173
```

Production build:
```bash
npm run build
npm run preview
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new `USER` (`{ name, email, password }`) |
| `POST` | `/auth/login` | Public | Authenticate and receive `{ user, token }` |
| `GET` | `/auth/me` | Authenticated | Return current user profile |

### Events
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/events` | Public | List upcoming events (`dateTime > now`) with `page`, `limit`, `sortBy`, `order`, `featured` |
| `GET` | `/events/search` | Public | Filter upcoming events by `q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, plus pagination/sorting |
| `GET` | `/events/:id` | Public | Get event details by ID |
| `POST` | `/events` | `ADMIN` | Create a new event (`eventCode`, `name`, `description`, `venue`, `category`, `dateTime`, `price`, `totalSeats`, `imageUrl`, `isFeatured`) |
| `PUT` | `/events/:id` | `ADMIN` | Update event details and/or adjust `totalSeats` / `addSeats` |
| `POST` | `/events/:id/add-seats` | `ADMIN` | Atomically add `{ "seats": 50 }` positive integer capacity to `totalSeats` and `availableSeats` |
| `DELETE` | `/events/:id` | `ADMIN` | Delete event (blocked with `409` if upcoming event has `CONFIRMED` bookings) |

#### Example: Add Seats (`POST /api/events/:id/add-seats`)
- **Headers**: `Authorization: Bearer <ADMIN_JWT_TOKEN>`
- **Request Body**:
```json
{
  "seats": 50
}
```
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Seats added successfully",
  "data": {
    "event": {
      "_id": "6759...",
      "eventCode": "CON-AR-2026",
      "totalSeats": 850,
      "availableSeats": 690
    }
  }
}
```

### Bookings & Cancellation
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/events/:id/book` | Authenticated | Atomically book `{ tickets }` for an upcoming event (`201`) |
| `GET` | `/bookings/me` | Authenticated | List current user's bookings with event metadata |
| `POST` | `/bookings/:id/cancel` | Owner | Cancel a `CONFIRMED` booking before event start and restore seats |

### Admin Overview
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/stats` | `ADMIN` | Aggregated event, booking, revenue, and seat metrics |
| `GET` | `/admin/events` | `ADMIN` | List all events (upcoming + past) with search and pagination |
| `GET` | `/admin/bookings` | `ADMIN` | List all bookings with customer and event details (`status` filter) |

---

## Testing Instructions & Verified Results

### Backend Tests (Jest + Supertest against real MongoDB)
```bash
cd backend
npm test
npm run test:coverage
```
Observed results on latest run (full details in [docs/test-report.md](./docs/test-report.md)):
- **Test Suites**: `7 passed, 7 total` (`auth.service.test.ts`, `event.service.test.ts`, `booking.service.test.ts`, `auth.api.test.ts`, `events.api.test.ts`, `bookings.api.test.ts`, `admin.api.test.ts`)
- **Tests**: `29 passed, 29 total`
- **Coverage**: `85.11%` Statements | `62.16%` Branches | `85.00%` Functions | `86.39%` Lines (`100%` across Models, Routes, and Controllers)

### Frontend Tests (Jest + React Testing Library)
```bash
cd frontend
npm test
npm run test:coverage
```
Observed results on latest run:
- **Test Suites**: `6 passed, 6 total` (`LoginPage.test.tsx`, `RegisterPage.test.tsx`, `EventsPage.test.tsx`, `EventDetailsPage.test.tsx`, `MyBookingsPage.test.tsx`, `AdminEventsPage.test.tsx`)
- **Tests**: `10 passed, 10 total`
- **Coverage**: `49.78%` Statements | `41.97%` Branches | `37.61%` Functions | `49.35%` Lines

### Linting & Type-Checking
```bash
cd backend && npm run build && npm run lint
cd frontend && npm run build && npm run lint
```

---

## Deployment Instructions

### Option 1: Cloud Deployment (Recommended)
1. **Database (MongoDB Atlas)**: Provision an M0+ cluster, allow network access, and copy the `mongodb+srv://` URI.
2. **Backend (Render / Railway)**:
   - Root directory: `backend`
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN=<your-frontend-url>`, `NODE_ENV=production`.
3. **Frontend (Vercel / Netlify)**:
   - Root directory: `frontend`
   - Build command: `npm install && npm run build`
   - Output directory: `dist`
   - Set `VITE_API_URL=https://<your-backend-domain>/api`. (`frontend/vercel.json` handles SPA client routing.)

### Option 2: Docker Compose
```bash
JWT_SECRET=your_strong_secret_key docker compose up --build
```

---

## Screenshots

### 1. Landing Page & Hero Gallery
![VyBora Landing Page](./docs/screenshots/homepage-hero.jpg)

### 2. Event Discovery, Category & Venue Filtering
![Event Discovery Concert and Mumbai Filter](./docs/screenshots/events-search-filter.jpg)

![Event Discovery Sports Filter](./docs/screenshots/events-sports-filter.jpg)

### 3. Event Details & Live Ticket Calculator
![Event Details and Ticket Booking Panel](./docs/screenshots/event-details.jpg)

### 4. My Bookings & Cancellation Management
![My Bookings Page](./docs/screenshots/my-bookings.png)

### 5. Authentication (Login)
![Login Page](./docs/screenshots/login.jpg)

---

## Known Limitations

- Frontend unit tests cover core user flows (`LoginPage`, `RegisterPage`, `EventsPage`, `EventDetailsPage`, `MyBookingsPage`, `AdminEventsPage`) with mocked API services (`49.78%` overall frontend statement coverage); `HomePage`, `AdminDashboardPage`, and `AdminBookingsPage` do not yet have dedicated unit suites.
- Payment processing is simulated via immediate booking confirmation (`ticketPriceAtBooking * tickets`) since no payment gateway integration was required.
- Multi-document MongoDB transactions are avoided in favor of atomic conditional `$inc` updates + compensating rollback so the app works identically on standalone local MongoDB instances as well as Atlas replica sets.

---

## My AI Usage

- **Tools Used**: I used **Antigravity (Gemini)** as an AI coding and review assistant throughout development.
- **How It Contributed**: AI assisted with initial architecture design, scaffolding backend Express/Mongoose modules and frontend React/Tailwind components, drafting Jest/Supertest/React Testing Library test cases (including concurrent booking/cancellation and `add-seats` TDD tests), debugging local environment and TypeScript issues, documenting the project, and performing the security audit and transcript redaction.
- **Reflection**: Using AI accelerated repetitive scaffolding and helped surface edge cases early—such as preventing seat overselling under concurrent requests, maintaining booked-seat invariants when adding capacity, and guarding against double-cancellation seat restoration—while all business rules, security checks, builds, and test suites were verified directly against a real MongoDB database.
- **Conversation History**: The assessment AI conversation transcript (with credentials and local home paths redacted) is preserved in [`prompts/conversation-transcript.jsonl`](./prompts/conversation-transcript.jsonl), and security/test reports are available in [`docs/security-audit.md`](./docs/security-audit.md) and [`docs/test-report.md`](./docs/test-report.md).
