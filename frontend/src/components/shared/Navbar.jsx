// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\Navbar.jsx
import React, { useContext } from 'react';
import { Menu, Bell } from 'lucide-react';
import { NotificationContext } from '../../context/NotificationContext';

const Navbar = ({ toggleSidebar }) => {
  const { unreadCount, notifications, markAsRead } = useContext(NotificationContext);
  const [showNotifications, setShowNotifications] = React.useState(false);

  return (
    <header className="h-16 bg-card-bg/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="md:hidden text-text-light hover:text-primary transition-colors"
        >
          <Menu size={24} />
        </button>
        <h2 className="text-xl font-semibold hidden sm:block text-text-light">Client Portal</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button 
            className="p-2 text-text-muted hover:text-white relative transition-colors"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-card-bg border border-border rounded-lg shadow-xl py-2 z-50 max-h-96 overflow-y-auto">
              <div className="px-4 py-2 border-b border-border">
                <h3 className="text-sm font-semibold text-white">Notifications</h3>
              </div>
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-text-muted text-sm">
                  No notifications yet.
                </div>
              ) : (
                notifications.slice(0, 5).map(n => (
                  <div 
                    key={n._id} 
                    className={`px-4 py-3 hover:bg-border/50 cursor-pointer transition-colors ${!n.isRead ? 'border-l-2 border-primary bg-primary/5' : ''}`}
                    onClick={() => {
                      if (!n.isRead) markAsRead(n._id);
                    }}
                  >
                    <p className={`text-sm ${!n.isRead ? 'text-white' : 'text-text-muted'}`}>{n.message}</p>
                    <p className="text-xs text-text-muted mt-1">Just now</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
