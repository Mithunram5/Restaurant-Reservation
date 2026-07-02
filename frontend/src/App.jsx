import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';

// Customer Pages
import CustomerLayout from './pages/customer/CustomerLayout';
import CustomerHome from './pages/customer/CustomerHome';
import BookTable from './pages/customer/BookTable';
import MyReservations from './pages/customer/MyReservations';
import MyWaitlist from './pages/customer/MyWaitlist';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import AdminReservations from './pages/admin/AdminReservations';
import AdminTables from './pages/admin/AdminTables';
import AdminHours from './pages/admin/AdminHours';
import AdminFloorPlan from './pages/admin/AdminFloorPlan';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;

  return children;
};

function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Customer Portal */}
        <Route path="/customer" element={
          <ProtectedRoute role="customer"><CustomerLayout /></ProtectedRoute>
        }>
          <Route index element={<CustomerHome />} />
          <Route path="book" element={<BookTable />} />
          <Route path="reservations" element={<MyReservations />} />
          <Route path="waitlist" element={<MyWaitlist />} />
        </Route>

        {/* Admin Portal */}
        <Route path="/admin" element={
          <ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>
        }>
          <Route index element={<AdminHome />} />
          <Route path="reservations" element={<AdminReservations />} />
          <Route path="tables" element={<AdminTables />} />
          <Route path="hours" element={<AdminHours />} />
          <Route path="floorplan" element={<AdminFloorPlan />} />
        </Route>

        <Route path="/" element={
          user ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/customer" />) : <Navigate to="/login" />
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
