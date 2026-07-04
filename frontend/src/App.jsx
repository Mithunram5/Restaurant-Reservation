import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

import CustomerLayout from './pages/customer/CustomerLayout';
import CustomerHome from './pages/customer/CustomerHome';
import BookTable from './pages/customer/BookTable';
import MyReservations from './pages/customer/MyReservations';
import ReservationDetails from './pages/customer/ReservationDetails';
import CustomerProfile from './pages/customer/CustomerProfile';

import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import AdminReservations from './pages/admin/AdminReservations';
import AdminReservationDetails from './pages/admin/AdminReservationDetails';
import AdminTables from './pages/admin/AdminTables';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminWaitlist from './pages/admin/AdminWaitlist';
import AdminReports from './pages/admin/AdminReports';
import AdminHours from './pages/admin/AdminHours';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-primary"></div>
          <p className="text-sm text-slate-600">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;

  return children;
};

function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/customer" replace />) : <LandingPage />} />
        <Route path="/login" element={user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/customer" replace />) : <Login />} />
        <Route path="/register" element={user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/customer" replace />) : <Register />} />

        <Route path="/customer" element={<ProtectedRoute role="customer"><CustomerLayout /></ProtectedRoute>}>
          <Route index element={<CustomerHome />} />
          <Route path="book" element={<BookTable />} />
          <Route path="reservations" element={<MyReservations />} />
          <Route path="reservations/:id" element={<ReservationDetails />} />
          <Route path="profile" element={<CustomerProfile />} />
        </Route>

        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminHome />} />
          <Route path="reservations" element={<AdminReservations />} />
          <Route path="reservations/:id" element={<AdminReservationDetails />} />
          <Route path="tables" element={<AdminTables />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="waitlist" element={<AdminWaitlist />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="hours" element={<AdminHours />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
