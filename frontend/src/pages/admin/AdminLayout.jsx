import { Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import { LayoutDashboard, CalendarCheck, Armchair, Clock, LayoutGrid } from 'lucide-react';

const AdminLayout = () => {
  const { user } = useContext(AuthContext);

  const sidebarItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { label: 'Floor Plan', icon: LayoutGrid, path: '/admin/floorplan' },
    { label: 'Reservations', icon: CalendarCheck, path: '/admin/reservations' },
    { label: 'Tables', icon: Armchair, path: '/admin/tables' },
    { label: 'Operating Hours', icon: Clock, path: '/admin/hours' },
  ];

  return (
    <Layout 
      sidebarItems={sidebarItems} 
      title="Admin Portal" 
      subtitle={`Manager: ${user?.name || 'Admin'}`}
      role="admin"
    >
      <Outlet />
    </Layout>
  );
};

export default AdminLayout;
