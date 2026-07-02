import { NavLink } from 'react-router-dom';
import { LogOut, X, Menu } from 'lucide-react';
import { useState } from 'react';

const Sidebar = ({ items, title, subtitle, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  const sidebarContent = (
    <div className="h-full flex flex-col bg-indigo-950 text-white w-64">
      <div className="p-6 border-b border-indigo-900/50">
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">{title}</h2>
        <p className="text-indigo-300 text-sm">{subtitle}</p>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              end={item.path === '/customer' || item.path === '/admin'}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-indigo-200 hover:bg-indigo-900/50 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          );
        })}
      </div>

      <div className="p-4 border-t border-indigo-900/50">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-indigo-950 text-white rounded-lg shadow-lg"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 shadow-2xl">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="relative w-64 max-w-sm h-full bg-indigo-950 shadow-2xl">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-indigo-200 hover:bg-indigo-900 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
