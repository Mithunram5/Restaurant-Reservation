# Restaurant Reservation Management System

A full-stack web application for managing restaurant table reservations. Built with React, Node.js, Express, MongoDB, and JWT authentication. Designed as a junior full-stack developer assignment demonstrating core CRUD operations, role-based access control, and conflict-free reservation logic.

## 🎯 Core Features

### Customer Portal
- **Dashboard**: View upcoming reservations, stats, and quick actions
- **Book a Table**: Live availability checking with automatic best-fit table assignment
- **My Reservations**: View, filter, and cancel bookings
- **Waitlist**: Join queue if no tables available for selected slot
- **Profile**: View account details

### Admin Portal  
- **Dashboard**: KPI summary (total reservations, today's bookings, occupancy %)
- **Reservations**: Filter by date/status, update reservation status (Pending → Confirmed → Seated → Completed)
- **Tables**: Add, edit, enable/disable tables with capacity management
- **Customers**: View all users, promote/demote to admin, restrict/enable accounts
- **Waitlist**: Manage customer waitlist entries
- **Reports**: 7-day booking trends and peak hour analysis

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS + Framer Motion |
| Backend | Node.js + Express 5 |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Validation | Input validation + error handling |

## 📋 Project Structure

```
restaurant-reservation/
├── frontend/                    # React application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/             # Page components
│   │   │   ├── customer/      # Customer routes
│   │   │   ├── admin/         # Admin routes
│   │   │   ├── auth/          # Auth pages
│   │   ├── context/           # React Context (Auth)
│   │   ├── utils/             # Axios API client
│   │   └── App.jsx            # Main router
│   └── package.json
│
├── backend/                     # Express API
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # API endpoints
│   ├── middlewares/            # Auth middleware
│   ├── utils/                  # Helpers (fallback store, seeding)
│   ├── tests/                  # Integration tests
│   ├── server.js              # Entry point
│   ├── seed.js                # Database seeding
│   └── package.json
│
├── DEPLOYMENT.md              # Deployment guide
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or higher
- npm or yarn
- MongoDB (local or MongoDB Atlas)

### Backend Setup

```bash
cd backend
npm install

# Configure .env
echo "PORT=5000" > .env
echo "MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant_reservation" >> .env
echo "JWT_SECRET=your-secret-key" >> .env

# Start development server
npm run dev

# Or run with npm start (production)
npm start

# Run tests
npm test
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Start development server
npm run dev

# Build for production
npm run build
```

### Access the App
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Landing Page**: http://localhost:5173

## 🔐 Demo Credentials

### Admin Account
- **Email**: `admin@restaurant.com`
- **Password**: `password123`
- **Access**: Full admin dashboard, user management, all reports

### Customer Account
- **Email**: `customer@restaurant.com`
- **Password**: `password123`
- **Access**: Customer dashboard, create reservations, view own bookings

**Note**: Demo accounts are auto-seeded on first backend startup.

## 📖 Key Implementation Details

### 1. Reservation Availability Logic

The system prevents double bookings through:

```javascript
// Check for conflicts on same table, date, and time slot
const conflict = existingReservations.some(
  res => res.date === date && 
          res.timeSlot === timeSlot && 
          res.tableId === tableId && 
          res.status === 'Confirmed'
);

// If no conflict, assign best-fit table (smallest capacity >= guests)
const table = availableTables.find(t => t.capacity >= guests);
```

### 2. Role-Based Access Control (RBAC)

- **Frontend**: `<ProtectedRoute>` component blocks unauthorized navigation
- **Backend**: `protect` middleware validates JWT, `admin` middleware checks role

```javascript
router.post('/admin/users/:id', protect, admin, (req, res) => {
  // Only admin can access
});
```

### 3. Fallback Store (No Database Required)

When MongoDB is unavailable, the app uses an in-memory store so it can run locally without setup:

```javascript
// Automatically uses fallback if MONGO_URI not configured
if (!process.env.MONGO_URI) {
  fallbackStore.ensureSeeded();
}
```

### 4. Admin User Management

Admins can:
- **View all users**: `/admin/users`
- **Update user role**: Promote customer to admin or demote admin to customer
- **Restrict account**: Disable/enable user login access
- **Delete operations**: Mark users as inactive

```javascript
PATCH /admin/users/:id
{
  "role": "admin",        // Change role
  "isActive": false       // Disable account
}
```

## 📊 Database Schema

### User
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ("customer" | "admin"),
  isActive: Boolean,
  history: {
    totalVisits: Number,
    completedReservations: Number,
    noShows: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Table
```javascript
{
  _id: ObjectId,
  tableNumber: String (unique),
  capacity: Number,
  isActive: Boolean,
  zone: String,
  status: String ("Available" | "Reserved" | "Seated" | "Blocked"),
  createdAt: Date,
  updatedAt: Date
}
```

### Reservation
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  tableId: ObjectId (ref: Table),
  date: String (YYYY-MM-DD),
  timeSlot: String (HH:MM),
  guests: Number,
  notes: String,
  status: String ("Pending" | "Confirmed" | "Seated" | "Completed" | "Cancelled" | "No-Show"),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` — Create new account
- `POST /auth/login` — Login and get JWT token
- `GET /auth/profile` — Get current user profile

### Reservations (Customer)
- `POST /reservations` — Create reservation
- `GET /reservations/my-reservations` — Get user's bookings
- `GET /reservations/availability?date=X&timeSlot=Y&guests=Z` — Check availability
- `DELETE /reservations/:id` — Cancel booking

### Admin - Reservations
- `GET /admin/reservations` — List all reservations (filterable)
- `GET /admin/reservations/:id` — Get single reservation
- `PUT /admin/reservations/:id` — Update status
- `GET /admin/kpis` — Dashboard KPIs

### Admin - Users
- `GET /admin/users` — List all users
- `PATCH /admin/users/:id` — Update user (role, access)

### Admin - Tables
- `GET /tables` — List all active tables
- `POST /tables` — Create table (admin only)
- `PUT /tables/:id` — Update table
- `DELETE /tables/:id` — Deactivate table

### Admin - Waitlist
- `GET /waitlist` — List all waitlist entries
- `DELETE /waitlist/:id` — Remove from waitlist

## ✅ Testing

```bash
cd backend
npm test
```

**Test Coverage:**
- ✅ Reservation conflict prevention
- ✅ Table capacity validation
- ✅ Admin user disable/promote functionality
- ✅ Operating hours validation

## 📦 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide covering:
- Render.com setup
- Vercel frontend deployment
- Railway.app setup
- Environment configuration
- Troubleshooting

**Quick Deploy:**
1. Push code to GitHub
2. Connect repo to Render/Railway
3. Set environment variables
4. Deploy

## 📝 Assignment Assumptions

✅ Single restaurant location
✅ Fixed table inventory (no dynamic table creation required for operation)
✅ Simple in-memory fallback for offline/demo mode
✅ JWT for stateless authentication
✅ No real-time socket updates
✅ No payment processing
✅ No email notifications

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT authentication with 30-day expiry
- ✅ Role-based authorization on all admin routes
- ✅ CORS protection
- ✅ Input validation on all endpoints
- ✅ Environment variables for secrets (no hardcoded credentials)

## 🎓 What This Project Demonstrates

| Skill | Implementation |
|-------|----------------|
| **Backend API Design** | RESTful routes, proper HTTP status codes, error handling |
| **Database Modeling** | Mongoose schemas, relationships, indexing |
| **Authentication** | JWT tokens, password hashing, protected routes |
| **RBAC** | Role-based middleware, admin-only operations |
| **Conflict Resolution** | Double-booking prevention, capacity validation |
| **Frontend Integration** | API consumption, state management, error handling |
| **Form Validation** | Client-side and server-side validation |
| **Testing** | Integration tests for core logic |
| **Deployment** | Production-ready configuration |
| **Code Quality** | Clear structure, meaningful naming, comments |

## 🚦 Known Limitations

- No real-time updates (WebSocket not included)
- No email/SMS notifications
- No payment integration
- Floor plan visualization is table list only (not interactive drag-and-drop)
- No advanced analytics or export functionality
- Single restaurant (multi-tenant not supported)

## 💡 Future Enhancements (with more time)

1. **Interactive Floor Plan**: Drag-and-drop table positioning
2. **Email Notifications**: Confirmation, cancellation, waitlist promotion
3. **Availability Calendar**: Visual month view with occupancy
4. **Customer Profiles**: Dietary preferences, special occasions
5. **Advanced Analytics**: Peak hour prediction, no-show patterns
6. **Mobile App**: React Native version
7. **Real-time Updates**: WebSocket for live occupancy
8. **Payment Integration**: Deposit/prepayment for premium tables
9. **Review System**: Customer feedback and ratings
10. **Multi-restaurant**: Admin panel for multiple locations

## 📞 Support

For issues or questions:
1. Check existing GitHub issues
2. Review DEPLOYMENT.md for deployment help
3. Check `.env` configuration
4. Ensure MongoDB is accessible
5. Verify JWT_SECRET is set

## 📄 License

MIT

---

**Built for Assignment Evaluation**
Focus: Correctness, Clarity, Maintainability
Duration: 48 hours
Level: Junior Full-Stack Developer
