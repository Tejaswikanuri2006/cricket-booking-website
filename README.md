# CricBook - Cricket Ground Booking Experience

A modern, responsive, and fully-featured frontend web application for browsing and booking premium cricket grounds. State management is elegantly handled via `localStorage` for complete standalone operability.

## 🚀 Quick Start
Run the project using any local web server to enable JavaScript Fetch APIs (which powers the dynamic components). No backend server setup required, the application functions on its own!

**Python:**
`python -m http.server` \
or \
`python3 -m http.server`

**Node.js (using http-server):**
`npx http-server`

Open the local server URL (usually `http://localhost:8000`) and the application will completely function locally!

## ⭐ Core Features

1. **Robust Authentication System**
   - Implemented duplicate-email validations during registration.
   - Intelligent sessions via `localStorage` arrays to handle multiple user accounts reliably.
   - Clean UI state transitions hiding login options for logged-in users and displaying the Dashboard link.

2. **Ground Discovery Engine**
   - A highly cohesive, image-forward card layout grid presenting all premium and standard cricket grounds.
   - Detailed pricing, features grid, and distinct UI call-to-actions.

3. **Booking Logic & Validations**
   - Dynamic real-time calculation preventing past-date and past-timeslot bookings seamlessly.
   - Slot availability system visually highlighting locked/booked slots natively.
   - Instant visual update of total cart amount upon configuration selection.
   - Generation of persistent Booking IDs post-checkout.

4. **User Dashboard Insights**
   - Displays real-time aggregate statistics for active user workflows (Upcoming Matches vs Total Spent).
   - Instant visual diffs distinguishing Past and Upcoming bookings.
   - Features quick-actions allowing the user to `Cancel Bookings` directly from the UI without page refreshes.

5. **Fluid Dark-Mode UI**
   - Implemented using modern frontend architecture with specific lime green (`#39ff14`) accents contrasting over a `rgba`/`blur` glassmorphic theme.

## 📁 Project Architecture & Flow

- `components/`: Headless HTML snippets injected automatically into any document (`navbar.html`, `footer.html`) for max DRY principles.
- `css/`: Domain-isolated CSS chunks (`booking.css`, `login.css`) for high maintainability, falling back to global vars in `style.css` and standardizing under `responsive.css`.
- `js/`: 
   - `auth.js`: Handles session arrays, parsing credentials and manipulating the DOM on state change.
   - `booking.js`: Massive UI engine driving dashboard interactions and timezone specific real-time parsing. Includes cancellation algorithms.
   - `validation.js`: Robust user input checks with graphical password-strength evaluators.
   - `main.js`: Boots up the entire app component tree asynchronously.

Developed for complete portability and professional presentation natively in Chrome, Firefox and Edge.
