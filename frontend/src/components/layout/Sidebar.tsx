import { 
  Home, 
  Users, 
  BarChart3, 
  FileText, 
  LogOut,
  UserCheck,
  Award,
  LayoutDashboard
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import Avatar from '../common/Avatar';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const facultyNav = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Students', href: '/faculty/students', icon: Users },
    { name: 'Attendance', href: '/faculty/attendance', icon: UserCheck },
    { name: 'Internal Marks', href: '/faculty/marks', icon: Award },
    { name: 'Reports', href: '/faculty/reports', icon: BarChart3 },
  ];

  const adminNav = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Subjects', href: '/admin/subjects', icon: FileText },
  ];

  const navItems = user?.role === UserRole.ADMIN ? adminNav : facultyNav;

  const getRoleTitle = () => {
    switch (user?.role) {
      case UserRole.FACULTY: return 'Faculty Member';
      case UserRole.ADMIN: return 'Administrator';
      case UserRole.HOD: return 'Head of Department';
      default: return 'User';
    }
  };

  const getDepartment = () => user?.department || 'Administration';

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className="flex flex-col w-64 border-r border-gray-200 bg-white">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="ml-3 text-lg font-semibold text-gray-900">
            Smart<span className="text-primary-600">Attend</span>
          </span>
        </div>
        
        {/* Navigation */}
        <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 border border-primary-100'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon size={18} className="mr-3 flex-shrink-0" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
          
          {/* User Profile & Logout */}
          <div className="px-4 mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center px-3 py-2">
              {user?.name && <Avatar name={user.name} size="sm" className="flex-shrink-0" />}
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {getRoleTitle()} • {getDepartment()}
                </p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="mt-4 w-full flex items-center px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors"
            >
              <LogOut size={18} className="mr-3 flex-shrink-0" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;