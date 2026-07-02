import Sidebar from './Sidebar';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ sidebarItems, title, subtitle, role, children }) => {
  const { logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        items={sidebarItems} 
        title={title} 
        subtitle={subtitle} 
        onLogout={logout} 
      />
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <main className="flex-1 p-6 md:p-8 pt-20 lg:pt-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
