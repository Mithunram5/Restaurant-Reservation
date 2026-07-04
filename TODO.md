# TODO - Restaurant Reservation Management System

## Step 1 — Backend: make reservation API contract correct + validated ✅
- Update `backend/routes/reservationRoutes.js` to accept `time` or `timeSlot`.
- Add basic input validation (date, timeSlot/time, guests).

## Step 2 — Frontend: fix CreateReservation flow + API payload ✅
- Update `frontend/src/pages/customer/CreateReservation.jsx`:
  - Send `timeSlot` field name.
  - Fix UI flow to match backend (single-step booking).

## Step 3 — Frontend: remove sample fallback masking errors ✅
- Update `frontend/src/pages/customer/MyReservations.jsx`:
  - Remove `sampleReservations` fallback.
  - Keep empty list + console error on API failure.

## Step 4 — Backend admin KPI: replace fake occupancy ✅
- Update `backend/routes/adminRoutes.js` to compute occupancy from active table capacity vs reserved capacity for the day.

## Step 5 — Production-ready API baseURL ✅
- Update `frontend/src/utils/api.js` to use `import.meta.env.VITE_API_URL` with localhost fallback.

## Step 6 — Run & verify (pending)
- Run backend + seed.
- Run frontend.
- Manual test: auth, create reservation, prevent conflicts, cancel + waitlist promotion, admin updates.


