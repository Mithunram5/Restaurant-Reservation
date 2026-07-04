import { Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { LayoutDashboard, CalendarCheck, Armchair, Users2, Clock3, BarChart3, LayoutGrid } from 'lucide-react';

const AdminLayout = () => {
  const { user } = useContext(AuthContext);
  const sidebarItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },

    { label: 'Customers', icon: Users2, path: '/admin/customers' },
    { label: 'Waitlist', icon: Clock3, path: '/admin/waitlist' },
    { label: 'Hours', icon: Clock3, path: '/admin/hours' },
    { label: 'Reports', icon: BarChart3, path: '/admin/reports' },
  ];

  return (
    <Layout sidebarItems={sidebarItems} title="ReserveFlow" subtitle={`Manager · ${user?.name || 'Admin'}`} role="admin">
      <Outlet />
    </Layout>
  );
};

export default AdminLayout;
