# Tavola — Restaurant Reservation System

Full-stack restaurant table reservation platform. Guests book tables online; admins manage reservations, floor plan, customers, and reports from a single dashboard.

## Features

### Customer
- Book a table with date, time (from restaurant hours), guests, and notes
- Two-step flow: check availability → confirm reservation
- Past and completed slots cannot be booked
- View and cancel upcoming reservations

### Admin
- **Dashboard** — KPIs, live occupied tables, restaurant hours editor
- **Reservations** — filter, view, update status (Confirmed → Completed / Cancelled)
- **Tables** — add/remove tables, see guest occupancy per table
- **Customers** — guest profiles with booking history
- **Reports** — real 7-day bookings, peak hours, top tables

## Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | React 19, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB Atlas (or in-memory fallback for local dev) |
| Auth | JWT |

## Quick Start (Local)

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add your MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

### Demo accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@restaurant.com | password123 |
| Customer | customer@restaurant.com | password123 |

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel (frontend) + Render (backend) setup.

**Summary:**
1. Push repo to GitHub
2. Deploy `backend/` to Render — set `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`
3. Deploy `frontend/` to Vercel — set `VITE_API_URL` to your Render API URL + `/api`
4. Update Render `FRONTEND_URL` with your Vercel domain

## API Health

```
GET /api/health
```

## Project Structure

```
├── backend/          Express API
│   ├── models/       Mongoose schemas
│   ├── routes/       API endpoints
│   └── utils/        Time slots, operating hours, fallback store
├── frontend/         React SPA
│   └── src/
│       ├── pages/customer/   Guest portal
│       └── pages/admin/      Admin dashboard
├── render.yaml       Render blueprint
└── DEPLOYMENT.md     Full deploy guide
```

## License

MIT
