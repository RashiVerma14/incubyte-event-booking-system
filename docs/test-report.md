# Test Execution & Verification Report

**Project**: VyBora — Event Ticket Booking System  
**Date**: 2026-12-11  
**Runtime Environment**: Windows (`Node v26.13.1`, `npm 11.20.0`, local MongoDB server on `127.0.0.1:27017`)

---

## 1. Testing Methodology

- **Backend Unit & Integration Tests**:
  - **Frameworks**: `Jest 29.7.0`, `ts-jest`, `Supertest 7.0.0`.
  - **Database**: Real local MongoDB instance (`mongodb://127.0.0.1:27017/vybora_event_booking_test`), dropping and cleaning collections between tests (no in-memory database mocks).
  - **TDD Approach**: New endpoints such as `POST /api/events/:id/add-seats` were developed following Red–Green–Refactor (tests written and verified failing before implementation, then verified passing after implementation). Additional regression tests were added for expired JWTs, deleted-user JWTs, date-range filters, past-event booking invariants, and concurrent cancellations.
- **Frontend Unit & Component Tests**:
  - **Frameworks**: `Jest 29.7.0`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`.
  - **Scope**: Form validations, password visibility toggling, category/search filtering, ticket quantity calculation, sold-out disabling, booking cancellation confirmation dialog, and admin event deletion + dedicated `addSeats` flow (using mocked Axios service modules).

---

## 2. Backend Test Results

**Command Executed**:
```bash
npm --prefix backend run test:coverage
```

- **Status**: **PASSED** (`exit code 0`, duration `35.273 s`)
- **Test Suites**: `7 passed, 7 total`
- **Tests**: `29 passed, 29 total, 0 failed`

### Suites Executed
| Suite | Type | Outcome |
| --- | --- | --- |
| `src/tests/unit/auth.service.test.ts` | Unit | PASS |
| `src/tests/unit/event.service.test.ts` | Unit | PASS |
| `src/tests/unit/booking.service.test.ts` | Unit | PASS |
| `src/tests/integration/auth.api.test.ts` | Integration | PASS |
| `src/tests/integration/events.api.test.ts` | Integration | PASS |
| `src/tests/integration/bookings.api.test.ts` | Integration | PASS |
| `src/tests/integration/admin.api.test.ts` | Integration | PASS |

### Observed Backend Coverage
| Metric | Coverage |
| --- | --- |
| Statements | `85.11%` |
| Branches | `62.16%` |
| Functions | `85.00%` |
| Lines | `86.39%` |

*(Controllers, Mongoose Models, and Express Routes achieved `100%` statement and line coverage; Services achieved `85.51%` statements / `88.23%` lines.)*

---

## 3. Frontend Test Results

**Command Executed**:
```bash
npm --prefix frontend run test:coverage
```

- **Status**: **PASSED** (`exit code 0`, duration `16.105 s`)
- **Test Suites**: `6 passed, 6 total`
- **Tests**: `10 passed, 10 total, 0 failed`

### Suites Executed
| Suite | Outcome |
| --- | --- |
| `src/tests/LoginPage.test.tsx` | PASS |
| `src/tests/RegisterPage.test.tsx` | PASS |
| `src/tests/EventsPage.test.tsx` | PASS |
| `src/tests/EventDetailsPage.test.tsx` | PASS |
| `src/tests/MyBookingsPage.test.tsx` | PASS |
| `src/tests/AdminEventsPage.test.tsx` | PASS |

### Observed Frontend Coverage
| Metric | Coverage |
| --- | --- |
| Statements | `49.78%` |
| Branches | `41.97%` |
| Functions | `37.61%` |
| Lines | `49.35%` |

---

## 4. Production Build & Lint Verification

| Check | Command | Result |
| --- | --- | --- |
| Backend TypeScript Build | `npm --prefix backend run build` | **PASS** (`tsc`, 0 errors) |
| Backend ESLint | `npm --prefix backend run lint` | **PASS** (0 errors) |
| Frontend TypeScript + Vite Build | `npm --prefix frontend run build` | **PASS** (`2101 modules transformed`, built in `18.49s`) |
| Frontend ESLint | `npm --prefix frontend run lint` | **PASS** (0 errors) |

### Environment & Native Dependency Notes
- **`bcrypt` native module**: Verified loading and hashing/comparing cleanly on Windows x64 (`Node v26.13.1`); no binary incompatibility occurred.
- **Vite / Rollup binary**: `vite build` (`vite 7.3.8`) bundled cleanly on Windows x64 with no missing platform Rollup binary errors.
- **MongoDB connectivity**: Verified against live local MongoDB (`127.0.0.1:27017`). Note that inside restricted terminal sandboxes without loopback socket permissions, Jest cannot reach `127.0.0.1:27017` (`EACCES`); running outside the sandbox succeeds cleanly.

---

## 5. Edge Cases & API Endpoint Verification Matrix

| Area | Verified Business Rules & Edge Cases |
| --- | --- |
| **Auth & RBAC** | Registration hashes password with bcrypt and forces `USER` role; duplicate email rejected (`409`); wrong password/unknown email rejected (`401`); invalid/expired/deleted-user JWT rejected (`401`); normal `USER` blocked from admin routes (`403`). |
| **Events** | Unique uppercase `eventCode` (`409` on duplicate); default listing returns upcoming events only; search filters by `q`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`, pagination, and sorting; `PUT /api/events/:id` preserves booked seats and rejects reducing `totalSeats` below booked seats (`400`); `DELETE /api/events/:id` blocked (`409`) when upcoming event has `CONFIRMED` bookings. |
| **Add Seats** | `POST /api/events/:id/add-seats` restricted to `ADMIN` (`401` unauth, `403` `USER`); rejects missing `seats`, `0`, negative, decimal, non-numeric body (`400`), and nonexistent event (`404`); atomically increments both `totalSeats` and `availableSeats`. |
| **Booking Engine** | Requires auth (`401`); rejects decimal/`0`/negative quantities (`400`) and past events (`400`) without altering `availableSeats`; rejects insufficient seats (`409`); snapshots `ticketPriceAtBooking`; prevents overselling under concurrent requests (`Promise.all` HTTP & service tests). |
| **Cancellation** | Owner-only (`403` for other users); rejects past/started events (`400`); prevents double cancellation (`400`) and double seat restoration under concurrent cancel attempts (`Promise.all` HTTP & service tests); accurately restores `availableSeats`. |

---

## 6. Tests Not Run & Known Limitations

- **Automated Chrome DevTools Browser E2E**: Earlier browser automation could not connect because Chrome remote debugging (`DevToolsActivePort`) was not active in the user's Chrome session. Instead, live HTTP end-to-end verification (`GET /`, `GET /api/health`, seeded events, booking, and cancellation) was run against the live local servers, and the UI was manually exercised by the user (screenshots archived in `docs/screenshots/`).
- **Frontend Coverage**: `HomePage`, `AdminDashboardPage`, `AdminBookingsPage`, `Navbar`, `Footer`, and `ProtectedRoute` do not yet have dedicated RTL test suites (`49.78%` overall frontend statement coverage), and frontend tests mock Axios services rather than hitting a live backend inside Jest.
- **Error Middleware Branch Coverage**: `backend/src/middleware/error.middleware.ts` (`32%` statements) relies on fallback branches for Mongoose `CastError`/duplicate-key/500 handlers that are mostly intercepted by Zod validators and service-level checks first.

---

## 7. TDD Compliance Evidence & Limitations

- **Verified Red–Green–Refactor Cycle**:
  - `POST /api/events/:id/add-seats` strictly followed Red–Green–Refactor: unit, integration, and frontend modal tests were written first (`f95029c`), verified failing (`404` route missing / `addSeats` undefined), and then implemented (`9c2a7ee`) to pass all checks.
- **Historical Commit Limitations**:
  - Initial project modules (`75011e3..64b26da`) were committed in larger feature and test batches (`8a32e13` backend feat → `a839640` backend test; `420864e` frontend feat → `9f9cbcd` frontend test) rather than granular per-feature Red–Green–Refactor commits.
  - Even though tests were authored alongside or before implementation during those development sessions, **the Git commit log (`75011e3..64b26da`) alone does not demonstrate strict incremental TDD**, and commit history/timestamps have intentionally not been rewritten or fabricated.
