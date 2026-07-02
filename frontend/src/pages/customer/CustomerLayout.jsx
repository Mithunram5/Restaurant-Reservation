import { Outlet, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { LayoutDashboard, CalendarPlus, CalendarCheck, Clock } from 'lucide-react';

const CustomerLayout = () => {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const sidebarItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/customer' },
    { label: 'Book a Table', icon: CalendarPlus, path: '/customer/book' },
    { label: 'My Reservations', icon: CalendarCheck, path: '/customer/reservations' },
    { label: 'Waitlist', icon: Clock, path: '/customer/waitlist' },
  ];

  return (
    <Layout 
      sidebarItems={sidebarItems} 
      title="ReserveTable" 
      subtitle={`Welcome, ${user?.name || 'Guest'}`}
      role="customer"
    >
      <Outlet />
    </Layout>
  );
};

export default CustomerLayout;
