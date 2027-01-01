# Movie Booking Platform (CineSphere / CinemaX)

Full-stack movie ticket booking application combining an **Express 5 + MongoDB** REST API backend with a **React 19 + Vite + Tailwind CSS v4** frontend.

> The backend identifies itself as `"CinemaX Movie Booking Backend"` at `GET /`, while the frontend UI is branded as **CineSphere**.

For detailed component-level docs, see:
- [backend/README.md](backend/README.md) — API reference, schemas, middleware, and upload handling
- [frontend/README.md](frontend/README.md) — routes, components, styling, and client behavior

## Features

- **Movie Discovery:** Auto-advancing hero spotlight carousel, category/genre filtering (`All`, `Action`, `Sci-Fi`, `Drama`, `Animation`, `Adventure`, `Comedy`), search, "Coming Soon" section, and embedded YouTube trailer modal.
- **Movie Details & Showtimes:** Full synopsis, cast list, pricing preview (Standard vs. VIP Recliner), and interactive date/time-slot picker.
- **Interactive Seat Selection:** Live occupied seat lookup, 4 Standard rows (`A`–`D`, 8 seats/row) and 2 VIP Recliner rows (`E`–`F`, 6 seats/row), max 8 seats per booking, and conflict detection (`409`) against double-booking.
- **Checkout & E-Tickets:** Guest or authenticated booking, server-side pricing (subtotal + ₹30/seat convenience fee + 18% GST in INR), printable confirmation pass with confetti celebration, booking history, guest email lookup, and cancellation with refund status update.
- **Authentication:** JWT-based register/login (`7d` expiry), profile endpoint/update, and 1-click demo login buttons in the frontend modal.
- **Admin Dashboard:** Multiplex KPI stats (revenue, tickets sold, movie count), movie catalog management (add/delete), catalog re-seed button, and recent bookings table.
- **Auto-Seeding:** On startup, if the `movies` collection is empty, the backend seeds 9 sample movies with showtimes for today and the next 5 days.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js (ES Modules), Express `^5.3.0`, Mongoose `^9.11.2`, MongoDB, `jsonwebtoken`, `bcryptjs`, Multer, `cors`, `dotenv`, `nodemon` |
| **Frontend** | React `^19.2.8`, Vite `^8.3.0`, React Router DOM `^7.18.4`, Tailwind CSS `^4.3.3`, `lucide-react`, `canvas-confetti`, `oxlint` |

## Project Structure

```text
Movie-Booking/
├── backend/
│   ├── config/db.js                # MongoDB connection
│   ├── controllers/                # user, movies, booking controllers
│   ├── middlewares/auth.js         # authMiddleware, optionalAuthMiddleware, adminOnly
│   ├── models/                     # User, Movie, Booking Mongoose schemas
│   ├── routes/                     # /api/auth, /api/movies, /api/bookings
│   ├── uploads/                    # Uploaded media served at /uploads
│   ├── .env                        # Backend environment variables
│   ├── package.json
│   ├── README.md
│   └── server.js                   # Express app entry point & auto-seeding
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/             # Navbar, Footer, MovieCard, AuthModal, TrailerModal
│   │   ├── context/AuthContext.jsx # Auth state, JWT verification & toast notifications
│   │   ├── pages/                  # Home, MovieDetails, SeatSelection, BookingConfirmation, MyBookings, AdminPanel
│   │   ├── services/api.js         # Centralized fetch wrapper (movieApi, bookingApi, authApi)
│   │   ├── App.jsx                 # Client routes & layout
│   │   ├── index.css               # Tailwind v4 & custom glassmorphism/screen styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
└── README.md
```

## Quick Start

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Run the Backend

```bash
cd backend
npm install
```

Configure `backend/.env`:

```env
MONGO_URL=mongodb://localhost:27017/movie-booking
PORT=5000
JWT_SECRET=your_jwt_secret_here
CLIENT_URL=http://localhost:5173
API_BASE=http://localhost:5000
```

Start the API server:

```bash
npm run dev    # development (nodemon)
# or
npm start      # production (node server.js)
```

Backend runs at `http://localhost:5000` (health check: `GET /api/health`).

### 2. Run the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on the Vite dev server (default `http://localhost:5173`) and connects to `http://localhost:5000/api` (configured in `frontend/src/services/api.js`).

### Other Frontend Scripts

```bash
npm run build    # production build to dist/
npm run preview  # preview production build
npm run lint     # run oxlint
```

## Architecture & Flow

```text
React Frontend (Vite)
  │  Authorization: Bearer <cinesphere_token>
  │  http://localhost:5000/api
  ▼
Express 5 API (backend/server.js)
  ├── /api/auth       ── userRoutes.js    ── userController.js    ── User
  ├── /api/movies     ── movieRouter.js   ── moviesController.js  ── Movie (+ Multer /uploads)
  ├── /api/bookings   ── bookingRouter.js ── bookingController.js ── Booking
  └── /uploads/*      ── static media files
```

## API Overview

| Group | Method & Path | Auth | Purpose |
| --- | --- | --- | --- |
| **Health** | `GET /`, `GET /api/health` | Public | API status & timestamp |
| **Auth** | `POST /api/auth/register` | Public | Register account (first user becomes `admin`) |
| **Auth** | `POST /api/auth/login` | Public | Login & issue 7-day JWT |
| **Auth** | `GET /api/auth/me` | Required | Current authenticated user |
| **Auth** | `PUT /api/auth/profile` | Required | Update `fullName`, `phone`, `birthDate` |
| **Movies** | `GET /api/movies` | Public | List movies (`category`, `type`, `search`, `sort`, `order`, `page`, `limit`) |
| **Movies** | `GET /api/movies/:id` | Public | Single movie details |
| **Movies** | `GET /api/movies/seed` | Public | Reset & re-seed 9 sample movies |
| **Movies** | `POST /api/movies` | Public* | Create movie (JSON or `multipart/form-data`) |
| **Movies** | `PUT /api/movies/:id` | Public* | Update movie fields |
| **Movies** | `DELETE /api/movies/:id` | Public* | Delete movie & local poster/banner files |
| **Bookings** | `GET /api/bookings/occupied` | Public | Occupied seat IDs for `movieId`, `date`, `time` |
| **Bookings** | `POST /api/bookings` | Optional | Create booking with double-booking check |
| **Bookings** | `GET /api/bookings/my-bookings` | Optional | User bookings (or guest lookup via `?email=`) |
| **Bookings** | `GET /api/bookings/all` | Admin | All bookings + revenue/ticket stats |
| **Bookings** | `GET /api/bookings/:id` | Public | Lookup by `_id` or `bookingId` (`MB-YYYY-XXXXXX`) |
| **Bookings** | `PUT /api/bookings/:id/cancel` | Optional | Cancel booking & mark `refunded` |

*\*Movie write/seed routes do not currently enforce `authMiddleware` or `adminOnly`.*

## Frontend Routes

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | `Home` | Hero carousel, genre filters, Now Showing & Coming Soon grids |
| `/movie/:id` | `MovieDetails` | Synopsis, cast, pricing preview, date & showtime selection |
| `/seat-selection/:id` | `SeatSelection` | Interactive seat map (`?date=&time=&ampm=`), form & checkout |
| `/confirmation/:id` | `BookingConfirmation` | Printable e-ticket pass with confetti |
| `/my-bookings` | `MyBookings` | Booking history, guest email lookup & cancellation |
| `/admin` | `AdminPanel` | Analytics KPIs, movie CRUD, re-seed & recent bookings |

## Pricing Formula

Both the frontend (`SeatSelection.jsx`) and backend (`bookingController.js`) compute booking totals in `INR`:

- **Base Price:** Sum of selected seats (`recliner` for rows `E`/`F`, `standard` for rows `A`–`D`; defaults `₹420` / `₹220` if unset on movie)
- **Convenience Fee:** `₹30 × number of seats`
- **GST (18%):** `Math.round((basePrice + convenienceFee) * 0.18)`
- **Total Amount:** `basePrice + convenienceFee + tax`

## Authentication & Demo Accounts

- The **first registered account** in an empty database is automatically granted `role: "admin"` and `isAdmin: true`.
- `AuthModal.jsx` includes 1-click demo buttons (they attempt login and auto-register if missing):
  - **Demo User:** `alex@cinesphere.com` / `password123`
  - **Demo Admin:** `admin@cinesphere.com` / `admin123`

## Known Caveats

- Payments are simulated in demo mode (`createBooking` marks bookings as `confirmed` and `paid` immediately; `stripe` in `backend/package.json` is unused).
- `API_BASE_URL` in `frontend/src/services/api.js` is hardcoded to `http://localhost:5000/api`.
- `CLIENT_URL` in `backend/.env` is not currently passed to `cors()`.
- `/api/movies` mutation/seed endpoints and the `/admin` frontend route lack auth guards (though `GET /api/bookings/all` is protected by `authMiddleware` and `adminOnly`).
- `PUT /api/movies/:id` attaches Multer middleware, but `updateMovie` reads only `req.body` fields.
- `BookingConfirmation.jsx` renders a decorative `QrCode` icon rather than encoding `booking.qrCodeData`.
