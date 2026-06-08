import { 
  AlertCircle, 
  TrendingUp, 
  Calendar, 
  BookOpen, 
  Award,
  Bell,
  CheckCircle,
  Clock,
  Loader2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import dashboardService from '../../services/dashboardService';
import type { AttendanceSummary, MarkSummary } from '../../types';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary[]>([]);
  const [markSummary, setMarkSummary] = useState<MarkSummary[]>([]);
  const [overallAttendance, setOverallAttendance] = useState(0);
  
  // Mock data for charts (will be replaced by real data later)
  const attendanceData = [
    { month: 'Jan', attendance: 82 },
    { month: 'Feb', attendance: 85 },
    { month: 'Mar', attendance: 88 },
    { month: 'Apr', attendance: 87 },
    { month: 'May', attendance: 90 },
    { month: 'Jun', attendance: 92 },
  ];

  const marksData = [
    { name: 'A+', value: 2, color: '#10b981' },
    { name: 'A', value: 3, color: '#34d399' },
    { name: 'B', value: 4, color: '#60a5fa' },
    { name: 'C', value: 1, color: '#f59e0b' },
    { name: 'D', value: 0, color: '#f97316' },
  ];

  // Recent alerts (Mock data for now, could be fetched from notifications API)
  const alerts = [
    { 
      id: 1, 
      type: 'warning', 
      title: 'Low Attendance Alert', 
      message: 'Your attendance in Operating Systems is 68% (below 75%)', 
      time: '2 hours ago',
      action: 'Attend next 4 classes to reach 75%'
    },
    { 
      id: 2, 
      type: 'info', 
      title: 'Internal Marks Uploaded', 
      message: 'Internal 1 marks for Database Systems have been published', 
      time: '1 day ago',
      action: 'Check your marks'
    },
  ];

  // Upcoming classes (Mock data for now)
  const upcomingClasses = [
    { id: 1, subject: 'Database Systems', time: '9:00 AM - 10:30 AM', faculty: 'Prof. John Doe', room: 'Lab 301' },
    { id: 2, subject: 'Data Structures', time: '11:00 AM - 12:30 PM', faculty: 'Prof. Jane Smith', room: 'Room 205' },
    { id: 3, subject: 'Operating Systems', time: '2:00 PM - 3:30 PM', faculty: 'Prof. Bob Wilson', room: 'Room 310' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        
        // Fetch student overview (includes attendance and mark summaries)
        const overviewResponse = await dashboardService.getStudentOverview();
        setAttendanceSummary(overviewResponse.data.attendanceSummary || []);
        setMarkSummary(overviewResponse.data.markSummary || []);
        setOverallAttendance(overviewResponse.data.overallAttendance || 0);


      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Calculate stats from real data
  const calculateStats = () => {
    const totalSubjects = attendanceSummary.length;
    const safeSubjects = attendanceSummary.filter(s => s.percentage >= 75).length;
    const warningSubjects = attendanceSummary.filter(s => s.percentage >= 60 && s.percentage < 75).length;
    const dangerSubjects = attendanceSummary.filter(s => s.percentage < 60).length;
    
    return { totalSubjects, safeSubjects, warningSubjects, dangerSubjects, overallAttendance };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-primary-600" size={32} />
          <span className="ml-3 text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alerts Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Important Alerts & Notifications</h2>
          <Bell className="text-primary-600" size={20} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`border-l-4 rounded-lg p-4 ${
                alert.type === 'warning' 
                  ? 'border-amber-500 bg-amber-50' 
                  : alert.type === 'info'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-green-500 bg-green-50'
              }`}
            >
              <div className="flex items-start">
                {alert.type === 'warning' && <AlertCircle className="text-amber-600 mr-3 flex-shrink-0" size={20} />}
                {alert.type === 'info' && <Bell className="text-blue-600 mr-3 flex-shrink-0" size={20} />}
                {alert.type === 'success' && <CheckCircle className="text-green-600 mr-3 flex-shrink-0" size={20} />}
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-500 flex items-center">
                      <Clock size={12} className="mr-1" />
                      {alert.time}
                    </span>
                    <button className={`text-xs font-medium ${
                      alert.type === 'warning' 
                        ? 'text-amber-700 hover:text-amber-800' 
                        : alert.type === 'info'
                        ? 'text-blue-700 hover:text-blue-800'
                        : 'text-green-700 hover:text-green-800'
                    }`}>
                      {alert.action} →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats and Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column - Attendance Stats */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Attendance Overview</h2>
              <div className="flex items-center text-sm text-primary-600">
                <TrendingUp size={16} className="mr-1" />
                <span>+5% this month</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{overallAttendance.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Overall</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">{stats.safeSubjects}</div>
                <div className="text-sm text-green-600">Safe Subjects</div>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-lg">
                <div className="text-2xl font-bold text-amber-700">{stats.warningSubjects}</div>
                <div className="text-sm text-amber-600">Warning</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">{stats.dangerSubjects}</div>
                <div className="text-sm text-red-600">Critical</div>
              </div>
            </div>

            {/* Attendance Trend Chart */}
            <div className="h-72">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Attendance Trend (Last 6 Months)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" domain={[70, 100]} />
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Attendance']}
                      labelStyle={{ color: '#374151' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="attendance" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6, stroke: '#1d4ed8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Quick Info */}
        <div className="space-y-6">
          {/* Marks Distribution */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Marks Distribution</h2>
              <Award className="text-primary-600" size={20} />
            </div>
            
            <div className="h-64">
              <div className="w-full h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={marksData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {marksData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} subjects`, 'Count']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Upcoming Classes */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Today's Classes</h2>
              <Calendar className="text-primary-600" size={20} />
            </div>
            
            <div className="space-y-3">
              {upcomingClasses.map((cls) => (
                <div key={cls.id} className="border border-gray-200 rounded-lg p-3 hover:border-primary-300 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900">{cls.subject}</h3>
                      <p className="text-sm text-gray-600 mt-1">{cls.faculty}</p>
                    </div>
                    <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded">
                      {cls.time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-500">{cls.room}</span>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Join →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Details */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Subject-wise Performance</h2>
          <BookOpen className="text-primary-600" size={20} />
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attendance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Classes Required
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Internal Marks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendanceSummary.map((subject) => {
                const markData = markSummary.find(m => m.subjectId === subject.subjectId);
                const classesNeeded = Math.ceil((0.75 * subject.totalClasses - subject.attended) / 0.25);
                const status = subject.percentage >= 75 ? 'safe' : subject.percentage >= 60 ? 'warning' : 'danger';
                
                return (
                  <tr key={subject.subjectId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{subject.subjectName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-32 mr-3">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                status === 'safe' ? 'bg-green-500' : 
                                status === 'warning' ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${subject.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <span className={`text-sm font-medium ${
                          status === 'safe' ? 'text-green-700' : 
                          status === 'warning' ? 'text-amber-700' : 'text-red-700'
                        }`}>
                          {subject.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {subject.attended}/{subject.totalClasses} classes
                      </div>
                      {subject.percentage < 75 && (
                        <div className="text-xs text-amber-600 mt-1">
                          Need {classesNeeded} more to reach 75%
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {markData?.average != null ? `${markData.average.toFixed(1)}/50` : 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {markData?.internal1 != null && `I1: ${markData.internal1}`}
                        {markData?.internal2 != null && ` | I2: ${markData.internal2}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        status === 'safe' 
                          ? 'bg-green-100 text-green-800' 
                          : status === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {status === 'safe' ? 'Safe' : status === 'warning' ? 'Warning' : 'Critical'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        View Details →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
