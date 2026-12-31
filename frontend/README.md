# CineSphere Frontend

React single-page application for the **CineSphere** movie ticket booking platform. Built with **React 19**, **Vite 8**, **React Router 7**, and **Tailwind CSS v4**, featuring a dark cinematic UI with hero carousel, genre filtering, trailer playback, interactive seat selection, digital e-tickets, booking history, and an admin management console.

## Tech Stack

- **Library:** React `^19.2.8` & React DOM `^19.2.8`
- **Build Tool:** Vite `^8.3.0` (`@vitejs/plugin-react`)
- **Routing:** React Router DOM `^7.18.4`
- **Styling:** Tailwind CSS `^4.3.3` (`@tailwindcss/vite`), custom dark glassmorphism theme in `src/index.css`
- **Icons:** `lucide-react` `^1.61.0`
- **Effects:** `canvas-confetti` `^1.9.4` (booking confirmation burst)
- **Linting:** `oxlint` `^1.81.0` (configured via `.oxlintrc.json`)
- **Typography:** Google Fonts `Outfit` & `Plus Jakarta Sans` (loaded in `index.html`)

## Project Structure

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AuthModal.jsx       # Login / Register modal with 1-click demo credentials
│   │   ├── Footer.jsx          # Experience badges, links & support info
│   │   ├── MovieCard.jsx       # Poster card with rating, format badge & trailer play button
│   │   ├── Navbar.jsx          # Sticky header, search bar, user dropdown & mobile menu
│   │   └── TrailerModal.jsx    # Embedded YouTube trailer player modal
│   ├── context/
│   │   └── AuthContext.jsx     # Auth state, token verification, modals & toast notifications
│   ├── pages/
│   │   ├── AdminPanel.jsx      # KPI stats, movie catalog CRUD, re-seed & recent bookings
│   │   ├── BookingConfirmation.jsx # Digital pass, confetti & print action
│   │   ├── Home.jsx            # Hero spotlight carousel, genre filter & movie grids
│   │   ├── MovieDetails.jsx    # Backdrop, synopsis, price preview, date/showtime picker & cast
│   │   ├── MyBookings.jsx      # Authenticated booking list, guest email lookup & cancellation
│   │   └── SeatSelection.jsx   # Interactive seat matrix, recipient form & checkout summary
│   ├── services/
│   │   └── api.js              # Fetch wrapper & API clients (movieApi, bookingApi, authApi)
│   ├── App.jsx                 # Route definitions & layout shell
│   ├── index.css               # Tailwind import, custom scrollbar, glassmorphism & screen CSS
│   └── main.jsx                # React root wrapped in BrowserRouter
├── .oxlintrc.json
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

Make sure the backend server is running on `http://localhost:5000` (see `../backend/README.md`).

```bash
cd frontend
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR. |
| `npm run build` | Build the production bundle into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run `oxlint` across the project. |

## API Configuration

All HTTP requests are centralized in `src/services/api.js`:

- **Base URL:** `http://localhost:5000/api` (hardcoded as `API_BASE_URL`).
- **Authentication:** Reads JWT from `localStorage.getItem("cinesphere_token")` and attaches `Authorization: Bearer <token>` on requests.
- **User Persistence:** Caches user info in `localStorage` under `cinesphere_user` and re-verifies on mount via `GET /api/auth/me`.
- **Exported Clients:**
  - `movieApi`: `getMovies`, `getMovieById`, `createMovie`, `updateMovie`, `deleteMovie`, `seedMovies`
  - `bookingApi`: `getOccupiedSeats`, `createBooking`, `getMyBookings`, `getBookingById`, `cancelBooking`, `getAllBookings`
  - `authApi`: `login`, `register`, `getMe`, `updateProfile`

## Client Routes

Defined in `src/App.jsx`:

| Path | Component | Description |
| --- | --- | --- |
| `/` | `Home` | Hero carousel (movies with `type === "featured"` or `rating >= 8.5`, auto-advances every 7s), category filters (`All`, `Action`, `Sci-Fi`, `Drama`, `Animation`, `Adventure`, `Comedy`), `?search=` and `?filter=releaseSoon` query support, and Coming Soon grid. |
| `/movie/:id` | `MovieDetails` | Movie backdrop/poster, trailer modal trigger, Standard vs. VIP Recliner prices, interactive date tabs & time-slot chips, cast list, and CTA to seat selection. |
| `/seat-selection/:id` | `SeatSelection` | Reads `?date=`, `?time=`, and `?ampm=`. Displays live occupied seats, interactive seat grid (max 8 seats/booking), recipient contact form, payment method selector, and live price summary. |
| `/confirmation/:id` | `BookingConfirmation` | Triggers `canvas-confetti`, fetches booking by `_id` or `bookingId`, renders a printable digital pass (`window.print()`), and links to My Tickets. |
| `/my-bookings` | `MyBookings` | Displays active and cancelled tickets for signed-in users, or provides an email lookup form for guests. Supports viewing passes and cancelling active bookings. |
| `/admin` | `AdminPanel` | Multiplex dashboard with KPI cards (revenue, tickets sold, movie count), catalog table with delete action, Add Movie modal, Re-seed Movies button, and recent bookings table (up to 15 shown). |
| `*` | `Navigate` | Redirects unknown routes to `/`. |

## Key Features & Behavior

### Interactive Seat Map (`SeatSelection.jsx`)
- **Standard Class:** Rows `A`–`D`, 8 seats per row split into two blocks (`1–4` and `5–8`).
- **VIP Heated Luxury Recliners:** Rows `E`–`F`, 6 wider seats per row split into two blocks (`1–3` and `4–6`).
- **Selection Limit:** Up to **8 seats** per booking.
- **Pricing Display:** Matches backend calculation — tickets subtotal + `₹30` per-seat convenience fee + `18%` GST.
- **Conflict Handling:** Automatically refreshes occupied seats if the backend rejects a booking due to a seat conflict (`409`).

### Auth & Demo Shortcuts (`AuthContext.jsx` & `AuthModal.jsx`)
- Global `AuthProvider` manages `user`, `token`, `isAuthenticated`, `isAdmin`, modal state, and bottom-right toast notifications (auto-dismiss after 4s).
- `AuthModal` provides two 1-click demo buttons that attempt login and automatically register the account if it does not yet exist:
  - **Demo User:** `alex@cinesphere.com` / `password123`
  - **Demo Admin:** `admin@cinesphere.com` / `admin123` *(Note: on the backend, only the first registered account in an empty database is automatically granted `admin` role.)*

### Trailer Player (`TrailerModal.jsx`)
- Converts standard YouTube URLs (`youtube.com/watch?v=...`, `youtu.be/...`) into autoplay embed URLs inside an iframe modal.

## Styling Notes (`src/index.css`)

- Custom utility classes: `.glass-panel`, `.glass-card`, `.cinema-screen` (curved amber theater screen), `.text-gold-gradient`, `.text-cyan-gradient`, `.glow-amber`, `.glow-crimson`, and `.soft-pulse`.
- Dark base background `#08090e` / `#090b10` with amber (`#f59e0b`) selection and scrollbar accents.

## Current Caveats

- `API_BASE_URL` in `src/services/api.js` is hardcoded to `http://localhost:5000/api` rather than reading from a `VITE_*` environment variable.
- The `/admin` route is hidden in the navbar for non-admins, but is not blocked by a client-side route guard (booking analytics data is still protected on the backend by `authMiddleware` and `adminOnly`).
- `BookingConfirmation.jsx` renders a decorative `QrCode` icon from `lucide-react` rather than encoding `booking.qrCodeData` into a scannable QR image.
