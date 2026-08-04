import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/index';
import NotificationBell from '../common/NotificationBell';
import Avatar from '../common/Avatar';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">

          {/* Logo */}
          <div className="flex items-center">
            <Link
              to={user?.role === UserRole.STUDENT ? '/student/dashboard' : '/dashboard'}
              className="flex items-center gap-3"
            >
              <div className="h-9 w-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow">
                <span className="text-white font-extrabold text-lg">S</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                Smart<span className="text-primary-600">Attend</span>
              </span>
            </Link>
          </div>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center gap-2">
            {user && user.role !== UserRole.STUDENT && (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg font-medium transition-colors"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
            )}

            {/* Live Notification Bell */}
            <NotificationBell />

            {/* User Profile */}
            <div className="flex items-center gap-3 border-l pl-3 border-gray-200 ml-1">
              {user?.name && <Avatar name={user.name} size="sm" />}
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-800 leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role?.toLowerCase()}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-2">
            <NotificationBell />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-lg"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
          <div className="px-4 py-4 space-y-2">
            {user && user.role !== UserRole.STUDENT && (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-2.5 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
            )}
            <div className="pt-3 mt-2 border-t border-gray-100">
              <div className="flex items-center gap-3 px-3 py-2">
                {user?.name && <Avatar name={user.name} size="sm" />}
                <div>
                  <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{user?.role?.toLowerCase()}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="mt-2 w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;