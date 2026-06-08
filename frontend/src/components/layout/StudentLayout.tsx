import type { ReactNode } from 'react';
import { Bell, User, Home, BookOpen, BarChart3, LogOut, Menu, X, GraduationCap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboardService';

interface StudentLayoutProps {
  children: ReactNode;
}

const StudentLayout = ({ children }: StudentLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const [studentStats, setStudentStats] = useState<any>(null);

  const studentNav = [
    { name: 'Dashboard', href: '/student/dashboard', icon: Home },
    { name: 'Attendance', href: '/student/attendance', icon: BookOpen },
    { name: 'Marks', href: '/student/marks', icon: BarChart3 },
    { name: 'Profile', href: '/student/profile', icon: User },
  ];

  useEffect(() => {
    const fetchOverviewStats = async () => {
      if (!user) return;
      try {
        const response = await dashboardService.getStudentOverview();
        setStudentStats(response.data);
      } catch (err) {
        console.error('Failed to load layout stats', err);
      }
    };
    fetchOverviewStats();
  }, [user]);

  const studentInfo = user || {
    name: 'Student',
    rollNumber: 'CS201',
    year: '2',
    department: 'Computer Science',
  };

  const getRollNumber = () => {
    if (studentInfo && 'rollNumber' in studentInfo) {
      return (studentInfo as any).rollNumber;
    }
    return 'N/A';
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/student/dashboard" className="flex items-center">
                  <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                    <GraduationCap size={20} className="text-white" />
                  </div>
                  <span className="ml-3 text-xl font-bold text-gray-900">
                    Student Portal
                  </span>
                </Link>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                {studentNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} className="inline mr-2" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
              
              <button className="p-2 text-gray-500 hover:text-gray-700 relative">
                <Bell size={20} />
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="flex items-center space-x-3 border-l pl-4 border-gray-200">
                <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <User size={18} className="text-primary-600" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-700">{studentInfo.name}</p>
                  <p className="text-xs text-gray-500">{getRollNumber()}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-2 text-gray-500 hover:text-red-600"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-500 hover:text-gray-700"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="px-4 py-3 space-y-2">
              {studentNav.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon size={18} className="mr-3" />
                    {item.name}
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={18} className="text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{studentInfo.name}</p>
                    <p className="text-xs text-gray-500">{getRollNumber()}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="mt-4 w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-lg"
                >
                  <LogOut size={18} className="mr-3" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Info Banner */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="flex items-center">
                <div className="h-16 w-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <User size={28} />
                </div>
                <div className="ml-4">
                  <h1 className="text-2xl font-bold">{studentInfo.name}</h1>
                  <p className="text-primary-100 font-medium">
                    {getRollNumber()}{studentInfo.department ? ` • ${studentInfo.department}` : ''}{(studentInfo as any).year ? ` • Year ${(studentInfo as any).year}` : ''}
                  </p>
                </div>
              </div>
              <div className="mt-4 md:mt-0">
                <div className="flex flex-wrap gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {studentStats?.overallAttendance != null ? `${studentStats.overallAttendance.toFixed(0)}%` : '0%'}
                    </div>
                    <div className="text-primary-100 text-sm">Overall Attendance</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {studentStats?.averagePerformance != null ? `${studentStats.averagePerformance.toFixed(1)}%` : '0%'}
                    </div>
                    <div className="text-primary-100 text-sm">Avg. Marks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {studentStats?.attendanceSummary?.length || 0}
                    </div>
                    <div className="text-primary-100 text-sm">Active Subjects</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        {children}
      </main>
    </div>
  );
};

export default StudentLayout;