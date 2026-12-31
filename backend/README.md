# Movie Booking Backend (`CinemaX`)

REST API backend for the movie ticket booking platform built with **Node.js**, **Express 5**, and **MongoDB (Mongoose)**. It provides JWT-based authentication, movie catalog management with image/media uploads, showtime slot generation, double-booking prevention, booking management, and admin analytics.

> Note: The root health response identifies the service as `"CinemaX Movie Booking Backend"`, while the frontend brands the application as **CineSphere**.

## Tech Stack

- **Runtime:** Node.js (ES Modules, `"type": "module"`)
- **Framework:** Express `^5.3.0`
- **Database:** MongoDB with Mongoose `^9.11.2`
- **Authentication:** `jsonwebtoken` (`^9.0.3`, 7-day tokens) & `bcryptjs` (`^3.0.3`)
- **File Uploads:** Multer `^2.4.0` (disk storage in `uploads/`)
- **Config & Middleware:** `dotenv` (`^18.0.7`), `cors` (`^2.8.6`)
- **Dev Tooling:** `nodemon` (`^3.1.14`)

> `bcrypt`, `body-parser`, `stripe`, `uuid`, and `validator` are listed in `package.json`, but are not currently imported in the source files.

## Project Structure

```text
backend/
├── config/
│   └── db.js                   # MongoDB connection helper (uses MONGO_URL)
├── controllers/
│   ├── bookingController.js    # Occupied seats, create/list/cancel bookings, admin stats
│   ├── moviesController.js     # Movie CRUD, URL normalization, default slots, seeding
│   └── userController.js       # Register, login, profile lookup/update
├── middlewares/
│   └── auth.js                 # authMiddleware, optionalAuthMiddleware, adminOnly
├── models/
│   ├── bookingModel.js         # Booking schema & compound indexes
│   ├── movieModel.js           # Movie, slot, person & latestTrailer schemas
│   └── userModels.js           # User schema (roles: "user" | "admin")
├── routes/
│   ├── bookingRouter.js        # /api/bookings routes
│   ├── movieRouter.js          # /api/movies routes (+ Multer upload config)
│   └── userRoutes.js           # /api/auth routes
├── uploads/                    # Local uploaded assets (served statically at /uploads)
├── .env                        # Environment variables
├── package.json
└── server.js                   # App entry point, middleware, routes, auto-seed & startup
```

## Environment Variables

Create or configure `backend/.env` with the following keys:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URL` | Yes | — | MongoDB connection string used in `config/db.js`. Server exits on connection failure. |
| `PORT` | No | `5000` | Port the Express server listens on. |
| `JWT_SECRET` | Recommended | Hardcoded fallback string | Secret key used to sign and verify JWT tokens in `userController.js` and `middlewares/auth.js`. |
| `API_BASE` | No | `http://localhost:5000` | Base URL prepended when returning local `/uploads/...` asset paths from `moviesController.js`. |
| `CLIENT_URL` | No | — | Present in `.env` (not currently referenced in backend code; `cors()` allows all origins by default). |

## Getting Started

1. **Install dependencies:**

   ```bash
   cd backend
   npm install
   ```

2. **Configure `.env`:**

   ```env
   MONGO_URL=mongodb://localhost:27017/movie-booking
   PORT=5000
   JWT_SECRET=your_jwt_secret_here
   CLIENT_URL=http://localhost:5173
   API_BASE=http://localhost:5000
   ```

3. **Run the server:**

   ```bash
   # Development (with nodemon auto-reload)
   npm run dev

   # Production
   npm start
   ```

4. **Automatic Seeding:**

   On startup, `server.js` checks `Movie.countDocuments()`. If the collection is empty, it automatically calls `seedInitialMovies()` to insert **9 sample movies** with showtimes for today and the next 5 days (`10:30 AM`, `01:45 PM`, `05:15 PM`, `08:30 PM`, `11:00 PM`).

## Authentication & Authorization Middleware

Defined in `middlewares/auth.js` (expects `Authorization: Bearer <token>`):

- **`authMiddleware`**: Requires a valid JWT and existing user; attaches `req.user` (without `password`). Returns `401` otherwise.
- **`optionalAuthMiddleware`**: Attaches `req.user` if a valid Bearer token is provided; silently continues as a guest otherwise.
- **`adminOnly`**: Requires `req.user.role === "admin"` or `req.user.isAdmin === true`; returns `403` otherwise.

> **First User Admin Rule:** In `registerUser`, if the `users` collection has `0` documents, the first registered account is automatically assigned `role: "admin"` and `isAdmin: true`. Subsequent accounts default to `"user"`.

## API Reference

### General & Static

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Returns `{ status: "API Working", service: "CinemaX Movie Booking Backend" }`. |
| `GET` | `/api/health` | Returns `{ status: "ok", timestamp }`. |
| `GET` | `/uploads/:filename` | Serves uploaded media files from the local `uploads/` directory. |

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create account. Body: `fullName` (or `name`), `email`, `password` (min 6 chars), optional `username`, `phone`, `birthDate`. Returns `201` with `{ success, message, user, token }`. |
| `POST` | `/api/auth/login` | Public | Authenticate user. Body: `email`, `password`. Returns `200` with `{ success, message, token, user }`. |
| `GET` | `/api/auth/me` | Required | Return the authenticated user's profile. |
| `PUT` | `/api/auth/profile` | Required | Update `fullName`, `phone`, and/or `birthDate` for the authenticated user. |

### Movies (`/api/movies`)

> **Note:** Routes under `/api/movies` currently have no auth middleware attached.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/movies` | List movies with optional query params: `category` (`"All"` ignored, exact case-insensitive match), `type` (`normal`, `featured`, `releaseSoon`, `latestTrailer`; `"all"` ignored), `search` (case-insensitive regex across `movieName`, `story`, `categories`), `sort` (default `createdAt`), `order` (`"1"` asc, else desc), `page` (default `1`), `limit` (default `50`, max `100`). |
| `GET` | `/api/movies/:id` | Get a single normalized movie document by MongoDB ObjectId. |
| `GET` | `/api/movies/seed` | **Destructive reset:** deletes all documents in `Movie` and re-inserts the 9 sample movies. |
| `POST` | `/api/movies` | Create a movie (JSON or `multipart/form-data`). Supports Multer file fields: `poster`, `banner`, `trailerUrl`, `videoUrl`, `ltThumbnail` (max 1 each), and `castFiles`, `directorsFiles`, `producersFiles` (max 20 each). Requires `movieName` (or `title`). Auto-generates default 6-day showtime slots if `slots` is omitted. |
| `PUT` | `/api/movies/:id` | Update `movieName`, `type`, `poster`, `banner`, `rating`, `duration`, `story`, `categories`, `slots`, and `seatPrices`. |
| `DELETE` | `/api/movies/:id` | Delete a movie and attempt to unlink local `poster`/`banner` files from `uploads/`. |

### Bookings (`/api/bookings`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/bookings/occupied` | Public | Query params required: `movieId`, `date`, `time`. Returns unique occupied seat IDs across `confirmed`, `pending`, and `completed` bookings. |
| `POST` | `/api/bookings` | Optional | Create a booking (supports guest or logged-in user). Body: `{ movieId, showtime: { date, time, ampm? }, seats, customer?: { fullName, email, phone }, paymentMethod? }`. Rejects double-booked seats with `409 Conflict` and `takenSeats`. |
| `GET` | `/api/bookings/my-bookings` | Optional | Returns bookings sorted newest-first. If authenticated, matches `userId` or `customer.email`; otherwise requires `?email=` query parameter (returns `401` if neither is present). |
| `GET` | `/api/bookings/all` | Admin | Returns all bookings plus aggregated `stats`: `{ totalBookings, totalTickets, totalRevenue }` (revenue from `confirmed` + `paid`; tickets from `confirmed`). |
| `GET` | `/api/bookings/:id` | Public | Fetch booking details by MongoDB `_id` or human-readable `bookingId` (`MB-YYYY-XXXXXX`). |
| `PUT` | `/api/bookings/:id/cancel` | Optional | Cancel a booking by `_id` or `bookingId`. Marks `status: "cancelled"` and `paymentStatus: "refunded"`. |

## Pricing Calculation (Server-Side)

Calculated inside `createBooking` in `controllers/bookingController.js`:

- **Seat Classification:** Rows `E` and `F` default to `recliner`; all other rows default to `standard` (prices come from `movie.seatPrices`, defaulting to `₹220` standard / `₹420` recliner).
- **Convenience Fee:** `₹30 × number of seats`.
- **Tax (GST):** `Math.round((basePrice + convenienceFee) * 0.18)` (18%).
- **Total Amount:** `basePrice + convenienceFee + tax` (`currency: "INR"`).
- **Generated Identifiers:** `bookingId` (`MB-YYYY-XXXXXX`), `paymentId` (`PAY-<timestamp>-<4digits>`), and `qrCodeData` string.

## Data Models

### `User` (`models/userModels.js`)
- `fullName` (required), `username` (auto-generated fallback), `email` (required, unique, lowercase), `phone`, `birthDate`, `password` (required, bcryptjs-hashed), `role` (`"user"` | `"admin"`, default `"user"`), `isAdmin` (default `false`), `timestamps`.

### `Movie` (`models/movieModel.js`)
- `type` (`"normal"` | `"featured"` | `"releaseSoon"` | `"latestTrailer"`), `movieName` (required), `categories[]`, `poster`, `banner`, `trailerUrl`, `videoUrl`, `rating`, `votes`, `duration` (minutes, default `120`), `language` (default `"English"`), `certificate` (default `"UA 16+"`), `releaseDate`, `slots[]` (`{ date, time, ampm }`), `seatPrices` (`{ standard: 220, recliner: 420 }`), `auditorium`, `cast[]`, `directors[]`, `producers[]`, `story`, `latestTrailer`, `timestamps`.

### `Booking` (`models/bookingModel.js`)
- `bookingId` (unique, indexed), `movieId` (ref `Movie`), `userId` (ref `User`), `customer` (`fullName`, `email`, `phone`), `movie` snapshot (`id`, `title`, `poster`, `durationMins`, `category`, `rating`, `certificate`), `showtime` (`date`, `time`, `ampm`), `auditorium` (indexed), `seats[]` (`id`, `row`, `number`, `type`, `price`, non-empty validated), `totalTickets`, `basePrice`, `convenienceFee`, `tax`, `amount`, `currency` (`"INR"`), `status` (`"pending"` | `"confirmed"` | `"cancelled"` | `"completed"`, default `"confirmed"`), `paymentStatus` (`"pending"` | `"paid"` | `"failed"` | `"refunded"`, default `"paid"`), `paymentMethod`, `paymentId`, `qrCodeData`, `timestamps`.
- Compound indexes: `{ "movie.id": 1, "showtime.date": 1, "showtime.time": 1, status: 1 }` and `{ userId: 1, createdAt: -1 }`.

## Current Caveats

- `PUT /api/movies/:id` attaches the Multer `upload` middleware in `movieRouter.js`, but `updateMovie` currently reads only `req.body` fields and does not handle newly uploaded `req.files`.
- `POST /api/movies`, `PUT /api/movies/:id`, `DELETE /api/movies/:id`, and `GET /api/movies/seed` are not currently gated by `authMiddleware` / `adminOnly`.
- `createBooking` marks bookings as `confirmed` and `paid` immediately (demo online checkout; no live Stripe payment intent flow is wired up yet).
