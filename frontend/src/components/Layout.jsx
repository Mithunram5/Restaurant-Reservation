import Sidebar from './Sidebar';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ sidebarItems, title, subtitle, role, children }) => {
  const { logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-transparent">
      <Sidebar items={sidebarItems} title={title} subtitle={subtitle} onLogout={logout} role={role} />
      <main className="min-h-screen overflow-y-auto lg:ml-60">
        <div className="mx-auto w-full max-w-7xl p-6 pt-20 md:p-8 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
