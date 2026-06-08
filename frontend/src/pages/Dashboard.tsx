import {
  Users,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [facultyData, setFacultyData] = useState<any>(null);
  const [error, setError] = useState('');

  // Fetch dashboard data on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const overviewRes = await dashboardService.getFacultyOverview();
        setFacultyData(overviewRes.data);
      } catch (err: unknown) {
        const msg = (err as any)?.response?.data?.message
          || (err instanceof Error ? err.message : 'Failed to load dashboard data');
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Count low attendance subjects from trend data
  const lowAttendanceCount = facultyData?.attendanceTrends
    ? facultyData.attendanceTrends.filter((t: any) => t.value < 75).length
    : 0;

  const stats = [
    {
      label: 'Total Students',
      value: facultyData?.totalStudents?.toString() || '0',
      icon: Users,
      color: 'bg-blue-500',
      change: 'Enrolled in your subjects'
    },
    {
      label: 'Total Subjects',
      value: facultyData?.totalSubjects?.toString() || '0',
      icon: Calendar,
      color: 'bg-green-500',
      change: 'Active courses'
    },
    {
      label: 'Attendance Rate',
      value: facultyData?.averageAttendance != null
        ? `${facultyData.averageAttendance.toFixed(1)}%`
        : '0.0%',
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: 'Average across subjects'
    },
    {
      label: 'Low Attendance',
      value: lowAttendanceCount.toString(),
      icon: AlertCircle,
      color: 'bg-amber-500',
      change: 'Days below 75% threshold'
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back, {user?.name}
          {user?.department && ` • ${user.department}`}
          {user?.employeeId && ` • ID: ${user.employeeId}`}
        </p>

        {!error && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="text-green-600 mr-2" size={18} />
              <span className="text-green-700 text-sm">
                Connected to Smart Attendance System backend
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertCircle className="inline mr-2" size={18} />
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon size={20} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column – Attendance Trend */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Attendance Trends</h2>
            </div>

            {facultyData?.attendanceTrends && facultyData.attendanceTrends.length > 0 ? (
              <div className="space-y-3">
                {facultyData.attendanceTrends.map((trend: any, index: number) => (
                  <div key={index} className="flex items-center">
                    <span className="text-sm text-gray-500 w-16 shrink-0">{trend.label}</span>
                    <div className="flex-1 mx-3 bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          trend.value >= 75
                            ? 'bg-green-500'
                            : trend.value >= 60
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(trend.value, 100)}%` }}
                      />
                    </div>
                    <span className={`text-sm font-semibold w-14 text-right ${
                      trend.value >= 75 ? 'text-green-700' : trend.value >= 60 ? 'text-amber-700' : 'text-red-700'
                    }`}>
                      {trend.value.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <BarChart3 size={40} className="mx-auto mb-3 opacity-50" />
                <p>No attendance data yet. Start marking attendance to see trends here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column – Quick Actions & Info */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/faculty/attendance')}
                className="w-full btn-primary flex items-center justify-center"
              >
                <Calendar size={18} className="mr-2" />
                Mark Today's Attendance
              </button>
              <button
                onClick={() => navigate('/faculty/reports')}
                className="w-full btn-secondary flex items-center justify-center"
              >
                <BarChart3 size={18} className="mr-2" />
                Generate Report
              </button>
              <button
                onClick={() => navigate('/faculty/students')}
                className="w-full btn-secondary flex items-center justify-center"
              >
                <Users size={18} className="mr-2" />
                View Student List
              </button>
              <button
                onClick={() => navigate('/faculty/marks')}
                className="w-full btn-secondary flex items-center justify-center"
              >
                <TrendingUp size={18} className="mr-2" />
                Upload Marks
              </button>
            </div>
          </div>

          {/* User Info */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Information</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Role</span>
                <span className="font-medium text-gray-900 capitalize">{user?.role.toLowerCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email</span>
                <span className="font-medium text-gray-900 text-sm">{user?.email}</span>
              </div>
              {user?.department && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Department</span>
                  <span className="font-medium text-gray-900">{user.department}</span>
                </div>
              )}
              {user?.employeeId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Employee ID</span>
                  <span className="font-medium text-gray-900 font-mono">{user.employeeId}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className="flex items-center text-green-600 font-medium text-sm">
                  <Clock size={14} className="mr-1" />
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;