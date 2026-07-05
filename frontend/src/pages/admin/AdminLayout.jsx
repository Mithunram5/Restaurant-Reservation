import { Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { LayoutDashboard, CalendarCheck, Armchair, Users2, BarChart3 } from 'lucide-react';

const AdminLayout = () => {
  const { user } = useContext(AuthContext);
  const sidebarItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { label: 'Reservations', icon: CalendarCheck, path: '/admin/reservations' },
    { label: 'Tables', icon: Armchair, path: '/admin/tables' },
    { label: 'Customers', icon: Users2, path: '/admin/customers' },
    { label: 'Reports', icon: BarChart3, path: '/admin/reports' },
  ];

  return (
    <Layout sidebarItems={sidebarItems} title="Tavola" subtitle={`Admin · ${user?.name || 'Manager'}`}>
      <Outlet />
    </Layout>
  );
};

export default AdminLayout;
