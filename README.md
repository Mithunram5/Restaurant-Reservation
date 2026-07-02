# Restaurant Reservation Management System

A premium full-stack web application designed for a restaurant to manage table reservations efficiently, supporting both customer-facing and administrative features.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS v3, Framer Motion, Lucide React
- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens)

## Premium Features Included
### Customer Portal (`/customer`)
- **Modern Dashboard**: Welcome greeting, quick metrics (total bookings, upcoming, completed), and quick-action upcoming bookings.
- **Book a Table**: Intelligent slot & date booking. Gracefully checks capacity, conflicts, and operating hours. 
- **Auto-Waitlist Dialog**: Instantly prompts the user to join a waitlist if no tables are available for the selected slot.
- **My Reservations**: View all bookings, filter status, and cancel bookings with a secure confirm modal.
- **My Waitlist Queue**: Check current waitlist queue status.

### Administrator Portal (`/admin`)
- **KPI Summary**: Track total reservations, today's bookings, cancellations, and real-time occupancy percentage.
- **Manage Reservations**: Filter by date or search by customer name. Includes color-coded status update dropdowns (Confirmed, Completed, Cancelled, No-Show).
- **Customer History**: Integrates with the User model to track and display customer history (Visits, Completed, No-Shows) in the reservations list to manage repeat offenders.
- **Restaurant Layout Setup**: Dynamically add or delete tables and define seating capacities.
- **Operating Hours Configurator**: Adjust opening/closing times or set a date as "Closed" (handles both global default hours and specific date overrides).

---

## Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend` directory.
2. Run `npm install` to install dependencies.
3. Verify the `.env` configuration contains your MONGO_URI:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://mithunram:mithunram@cluster0.qhp42lg.mongodb.net/restaurant_reservation?appName=Cluster0
   JWT_SECRET=super_secret_jwt_key_123
   ```
4. Seed testing data by running `node seed.js`.
5. Start the backend by running `npx nodemon server.js`.

### 2. Frontend Setup
1. Navigate to the `frontend` directory.
2. Run `npm install` to install dependencies.
3. Start the development server by running `npm run dev`.
4. Open the app in your browser (usually `http://localhost:5173`).

---

## Testing Credentials
- **Admin**: `admin@test.com` / `password123`
- **Customer**: `john@test.com` / `password123`
- **Customer 2**: `jane@test.com` / `password123`

---

## Core System Architecture & Logic

### 1. Operating Hours Validation
All incoming reservations are checked against default or date-specific operating hours. Bookings are rejected if the time slot falls outside business hours or if the restaurant is marked closed on that day.

### 2. Reservation & Availability Matching
When booking a table:
- Filter active tables that have a capacity $\ge$ requested guests.
- Find already reserved tables for that specific date and time slot.
- Assign the first free, matching table. If none match, prompt for the Waitlist.

### 3. Automated Waitlist Promotion
When a user cancels a reservation, the system automatically checks the waitlist for that slot on a first-come, first-served basis. If a waitlisted group fits the capacity of the freed table, they are promoted to **Confirmed** automatically.

### 4. Role-based Access Control (RBAC)
Routes are protected on both ends:
- **Backend**: `protect` and `admin` middlewares decode JWTs and restrict data retrieval.
- **Frontend**: A custom `<ProtectedRoute>` wrapper intercepts unauthorised navigation and routes users back to their respective portal dashboard.
