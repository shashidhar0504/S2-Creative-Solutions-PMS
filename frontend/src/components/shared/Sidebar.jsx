// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\Sidebar.jsx
import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Logo from './Logo';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FolderOpen, 
  MessageSquare, 
  CreditCard, 
  BarChart3, 
  Settings,
  LogOut,
  History
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useContext(AuthContext);

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Clients', path: '/admin/clients', icon: <Users size={20} /> },
    { name: 'Projects', path: '/admin/projects', icon: <Briefcase size={20} /> },
    { name: 'Files', path: '/admin/files', icon: <FolderOpen size={20} /> },
    { name: 'Messages', path: '/admin/messages', icon: <MessageSquare size={20} /> },
    { name: 'Billing', path: '/admin/billing', icon: <CreditCard size={20} /> },
    { name: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
    { name: 'Activity Logs', path: '/admin/logs', icon: <History size={20} /> },
    { name: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> },
  ];

  const clientLinks = [
    { name: 'Dashboard', path: '/client', icon: <LayoutDashboard size={20} /> },
    { name: 'My Projects', path: '/client/projects', icon: <Briefcase size={20} /> },
    { name: 'Messages', path: '/client/messages', icon: <MessageSquare size={20} /> },
    { name: 'Invoices', path: '/client/invoices', icon: <CreditCard size={20} /> },
    { name: 'Profile', path: '/client/profile', icon: <Settings size={20} /> },
  ];

  const links = user?.role === 'admin' ? adminLinks : clientLinks;

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-card-bg border-r border-border transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
      <div className="p-4 flex items-center justify-between">
        <Logo className="w-8 h-8" />
        <button onClick={() => setIsOpen(false)} className="md:hidden text-text-muted hover:text-white">
          ✕
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {links.map((link) => (
            <li key={link.name}>
              <NavLink
                to={link.path}
                end={link.path === '/admin' || link.path === '/client'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-primary/20 text-primary border border-primary/30' 
                      : 'text-text-muted hover:bg-border hover:text-white'
                  }`
                }
              >
                {link.icon}
                <span className="font-medium">{link.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-text-muted truncate">{user?.title || user?.role}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-muted hover:text-red-400 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
