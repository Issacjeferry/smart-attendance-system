import {
  AlertCircle,
  TrendingUp,
  BookOpen,
  Award,
  CheckCircle,
  Clock,
  Loader2,
  AlertTriangle,
  Info,
  Bell,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import dashboardService from '../../services/dashboardService';
import notificationService from '../../services/notificationService';
import type { AttendanceSummary, MarkSummary } from '../../types';
import type { Notification } from '../../services/notificationService';

const typeConfig = {
  INFO:    { icon: Info,          border: 'border-blue-400',  bg: 'bg-blue-50',   text: 'text-blue-700'   },
  SUCCESS: { icon: CheckCircle,   border: 'border-green-400', bg: 'bg-green-50',  text: 'text-green-700'  },
  WARNING: { icon: AlertTriangle, border: 'border-amber-400', bg: 'bg-amber-50',  text: 'text-amber-700'  },
  DANGER:  { icon: AlertCircle,   border: 'border-red-400',   bg: 'bg-red-50',    text: 'text-red-700'    },
};

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const GRADE_COLORS = ['#10b981', '#34d399', '#60a5fa', '#f59e0b', '#f97316', '#ef4444'];

function getGrade(pct: number) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading]                       = useState(true);
  const [attendanceSummary, setAttendanceSummary]   = useState<AttendanceSummary[]>([]);
  const [markSummary, setMarkSummary]               = useState<MarkSummary[]>([]);
  const [overallAttendance, setOverallAttendance]   = useState(0);
  const [notifications, setNotifications]           = useState<Notification[]>([]);
  const [notifsLoading, setNotifsLoading]           = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const overviewResponse = await dashboardService.getStudentOverview();
        setAttendanceSummary(overviewResponse.data.attendanceSummary || []);
        setMarkSummary(overviewResponse.data.markSummary || []);
        setOverallAttendance(overviewResponse.data.overallAttendance || 0);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        setNotifsLoading(true);
        const res = await notificationService.getNotifications();
        // Show only latest 3 unread first, then read ones up to 3 total
        const unread = res.data.filter(n => !n.isRead).slice(0, 3);
        const read   = res.data.filter(n => n.isRead).slice(0, Math.max(0, 3 - unread.length));
        setNotifications([...unread, ...read]);
      } catch {
        // silent
      } finally {
        setNotifsLoading(false);
      }
    };
    fetchNotifs();
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch { /* silent */ }
  };

  // ─── Derived stats ──────────────────────────────────────────────────────────
  const safeSubjects    = attendanceSummary.filter(s => s.percentage >= 75).length;
  const warningSubjects = attendanceSummary.filter(s => s.percentage >= 60 && s.percentage < 75).length;
  const dangerSubjects  = attendanceSummary.filter(s => s.percentage < 60).length;

  // Real attendance bar chart from summary data
  const attendanceChartData = attendanceSummary.map(s => ({
    name: s.subjectCode || s.subjectName.substring(0, 8),
    attendance: s.percentage,
    label: s.subjectName,
  }));

  // Real marks pie chart — grade distribution
  const gradeCounts: Record<string, number> = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  markSummary.forEach(m => {
    if (m.average != null) {
      const pct = (m.average / 50) * 100;
      gradeCounts[getGrade(pct)]++;
    }
  });
  const marksData = Object.entries(gradeCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value], i) => ({ name, value, color: GRADE_COLORS[i] }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-600" size={32} />
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── Alerts / Notifications Section ──────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Bell size={18} className="text-primary-600" />
            Alerts &amp; Notifications
          </h2>
        </div>

        {notifsLoading ? (
          <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
            <Loader2 size={16} className="animate-spin" /> Loading notifications…
          </div>
        ) : notifications.length === 0 ? (
          <div className="card text-center py-6 text-gray-400">
            <CheckCircle size={28} className="mx-auto mb-2 text-green-400" />
            <p className="text-sm">You're all caught up — no new notifications.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {notifications.map(n => {
              const cfg = typeConfig[n.type] || typeConfig.INFO;
              const Icon = cfg.icon;
              return (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && handleMarkRead(n.id)}
                  className={`border-l-4 ${cfg.border} ${cfg.bg} rounded-lg p-4 ${
                    !n.isRead ? 'cursor-pointer hover:opacity-90' : 'opacity-70'
                  } transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <Icon size={18} className={`${cfg.text} flex-shrink-0 mt-0.5`} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm leading-tight">{n.title}</h3>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">{n.message}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock size={10} /> {timeAgo(n.createdAt)}
                        </span>
                        {!n.isRead && (
                          <span className={`text-[10px] font-bold ${cfg.text}`}>
                            Click to mark read
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Stats Row ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Overall Attendance', value: `${overallAttendance.toFixed(1)}%`, color: 'bg-primary-50', text: 'text-primary-700', icon: TrendingUp },
          { label: 'Safe Subjects',      value: safeSubjects,    color: 'bg-green-50', text: 'text-green-700',   icon: CheckCircle },
          { label: 'Warning',            value: warningSubjects, color: 'bg-amber-50', text: 'text-amber-700',   icon: AlertTriangle },
          { label: 'Critical',           value: dangerSubjects,  color: 'bg-red-50',   text: 'text-red-700',     icon: AlertCircle },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`${stat.color} rounded-xl p-4 border border-white shadow-sm`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-500">{stat.label}</span>
                <Icon size={16} className={stat.text} />
              </div>
              <div className={`text-2xl font-bold ${stat.text}`}>{stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Attendance Bar Chart (real data) */}
        <div className="lg:col-span-2 card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Subject-wise Attendance
          </h2>
          {attendanceChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#9ca3af" domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value: number) => [`${value.toFixed(1)}%`, 'Attendance']}
                    labelFormatter={(label) => {
                      const item = attendanceChartData.find(d => d.name === label);
                      return item?.label || label;
                    }}
                    contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar
                    dataKey="attendance"
                    radius={[4, 4, 0, 0]}
                  >
                    {attendanceChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.attendance >= 75 ? '#10b981' : entry.attendance >= 60 ? '#f59e0b' : '#ef4444'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <TrendingUp size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No attendance data yet</p>
              </div>
            </div>
          )}
          {/* Legend */}
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-green-500 inline-block" /> ≥75% Safe</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" /> 60–74% Warning</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-500 inline-block" /> &lt;60% Critical</span>
          </div>
        </div>

        {/* Grade Distribution Pie Chart (real data) */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Grade Distribution</h2>
          {marksData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={marksData}
                    cx="50%"
                    cy="45%"
                    outerRadius={70}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${Math.round((percent ?? 0) * 100)}%)`}
                    labelLine={false}
                  >
                    {marksData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} subject(s)`, 'Count']} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Award size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No marks data yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Subject-wise Detail Table ────────────────────────────────────────── */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BookOpen size={18} className="text-primary-600" />
            Subject-wise Performance
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Subject</th>
                <th className="px-4 py-3 text-left">Attendance</th>
                <th className="px-4 py-3 text-left">Classes</th>
                <th className="px-4 py-3 text-left">Internal Marks</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {attendanceSummary.map(subject => {
                const markData = markSummary.find(m => m.subjectId === subject.subjectId);
                const classesNeeded = Math.max(0, Math.ceil((0.75 * subject.totalClasses - subject.attended) / 0.25));
                const status = subject.percentage >= 75 ? 'safe' : subject.percentage >= 60 ? 'warning' : 'danger';
                const statusMap = {
                  safe:    { label: 'Safe',     cls: 'bg-green-100 text-green-800' },
                  warning: { label: 'Warning',  cls: 'bg-amber-100 text-amber-800' },
                  danger:  { label: 'Critical', cls: 'bg-red-100 text-red-800' },
                };
                return (
                  <tr key={subject.subjectId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{subject.subjectName}</div>
                      {subject.subjectCode && <div className="text-xs text-gray-400 font-mono">{subject.subjectCode}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${status === 'safe' ? 'bg-green-500' : status === 'warning' ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${subject.percentage}%` }}
                          />
                        </div>
                        <span className={`text-sm font-bold ${status === 'safe' ? 'text-green-700' : status === 'warning' ? 'text-amber-700' : 'text-red-700'}`}>
                          {subject.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-700">{subject.attended}/{subject.totalClasses}</div>
                      {subject.percentage < 75 && (
                        <div className="text-xs text-amber-600 mt-0.5">Need {classesNeeded} more</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">
                        {markData?.average != null ? `${markData.average.toFixed(1)}/50` : '—'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {markData?.internal1 != null && `I1: ${markData.internal1}`}
                        {markData?.internal2 != null && ` | I2: ${markData.internal2}`}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusMap[status].cls}`}>
                        {statusMap[status].label}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {attendanceSummary.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-400 text-sm">
                    No subject data available. Check with your admin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
