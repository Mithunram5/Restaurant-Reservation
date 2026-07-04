import { Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { LayoutDashboard, CalendarPlus, CalendarCheck, UserCircle2 } from 'lucide-react';

const CustomerLayout = () => {
  const { user } = useContext(AuthContext);
  const sidebarItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/customer' },
    { label: 'Book a Table', icon: CalendarPlus, path: '/customer/book' },
    { label: 'Reservations', icon: CalendarCheck, path: '/customer/reservations' },
    { label: 'Profile', icon: UserCircle2, path: '/customer/profile' },
  ];

  return (
    <Layout sidebarItems={sidebarItems} title="ReserveFlow" subtitle={user?.name || 'Guest'} role="customer">
      <Outlet />
    </Layout>
  );
};

export default CustomerLayout;
