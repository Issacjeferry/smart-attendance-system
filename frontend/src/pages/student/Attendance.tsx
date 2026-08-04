import { Calendar, Clock, UserCheck, TrendingUp, AlertCircle, Loader2, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import type { AttendanceRecord } from '../../types';

interface SubjectAttendanceSummary {
  subjectId: number;
  subjectName: string;
  totalClasses: number;
  attended: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
  status: string;
}

const StudentAttendance = () => {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState<SubjectAttendanceSummary[]>([]);
  const [dailyRecords, setDailyRecords] = useState<AttendanceRecord[]>([]);
  const [selectedLogDate, setSelectedLogDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // CSV export
  const exportCSV = () => {
    if (dailyRecords.length === 0) return;
    const header = '"Date","Subject","Code","Status","Remarks"\n';
    const rows = dailyRecords
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(r => `"${r.date}","${r.subjectName || ''}","${r.subjectCode || ''}","${r.status || ''}","${r.remarks || ''}"`);
    const csv = header + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `attendance_${user?.name?.replace(/ /g, '_') || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const fetchAttendanceData = async () => {
      if (!user?.id) return;
      try {
        setIsLoading(true);
        const [summaryRes, recordsRes] = await Promise.all([
          attendanceService.getAttendanceSummary(user.id),
          attendanceService.getAttendanceByStudent(user.id)
        ]);
        setSummaries(summaryRes.data);
        const sortedRecords = [...recordsRes.data].sort((a, b) => b.date.localeCompare(a.date));
        setDailyRecords(sortedRecords);
        setSelectedLogDate(current => current || sortedRecords[0]?.date || '');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load attendance details');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttendanceData();
  }, [user?.id]);

  // Calculate Overall Statistics
  const calculateOverallStats = () => {
    if (summaries.length === 0) {
      return { totalClasses: 0, totalPresent: 0, totalAbsent: 0, totalLate: 0, overallPercentage: 0 };
    }
    const totalClasses = summaries.reduce((sum, sub) => sum + sub.totalClasses, 0);
    const totalPresent = summaries.reduce((sum, sub) => sum + sub.attended, 0);
    const totalAbsent = summaries.reduce((sum, sub) => sum + sub.absent, 0);
    const totalLate = summaries.reduce((sum, sub) => sum + sub.late, 0);
    const overallPercentage = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

    return { totalClasses, totalPresent, totalAbsent, totalLate, overallPercentage };
  };

  const stats = calculateOverallStats();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      case 'LATE': return 'bg-amber-100 text-amber-800';
      case 'EXCUSED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Group daily logs by date
  const groupedLogs = dailyRecords.reduce<Record<string, { date: string; subjects: Array<{ name: string; code: string; status: string; remarks?: string }> }>>((acc, record) => {
    const dateStr = record.date;
    if (!acc[dateStr]) {
      acc[dateStr] = {
        date: dateStr,
        subjects: []
      };
    }
    acc[dateStr].subjects.push({
      name: record.subjectName || 'Subject',
      code: record.subjectCode || '',
      status: record.status,
      remarks: record.remarks
    });
    return acc;
  }, {});

  const dailyLogs = Object.values(groupedLogs).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const availableDates = dailyLogs.map(day => day.date);
  const selectedDay = dailyLogs.find(day => day.date === selectedLogDate);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading attendance data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
        <AlertCircle className="mr-2" size={20} />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Details</h1>
          <p className="text-gray-600 mt-2">Track your attendance across all subjects</p>
        </div>
        <button
          onClick={exportCSV}
          disabled={dailyRecords.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg mr-4">
              <TrendingUp className="text-primary-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Overall Attendance</p>
              <p className="text-2xl font-bold text-gray-900">{stats.overallPercentage}%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <UserCheck className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Classes Attended</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPresent}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg mr-4">
              <AlertCircle className="text-red-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Classes Missed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalAbsent}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-amber-100 rounded-lg mr-4">
              <Clock className="text-amber-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Late Arrivals</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalLate}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Details */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Subject-wise Attendance Summary</h2>
        <div className="space-y-6">
          {summaries.map((subject) => {
            const status = subject.percentage >= 75 ? 'safe' : subject.percentage >= 60 ? 'warning' : 'danger';
            const classesNeeded = Math.ceil((0.75 * subject.totalClasses - subject.attended) / 0.25);
            
            return (
              <div key={subject.subjectId} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{subject.subjectName}</h3>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className={`text-xl font-bold ${
                        status === 'safe' ? 'text-green-600' : 
                        status === 'warning' ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {subject.percentage.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {subject.attended}/{subject.totalClasses} classes
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Breakdown</span>
                    <div className="flex space-x-4 font-medium text-xs">
                      <span className="text-green-600">Attended: {subject.attended}</span>
                      <span className="text-red-600">Absent: {subject.absent}</span>
                      <span className="text-amber-600">Late: {subject.late}</span>
                      <span className="text-blue-600">Excused: {subject.excused}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden flex">
                    <div 
                      className="h-full bg-green-500" 
                      style={{ width: `${subject.totalClasses > 0 ? (subject.attended / subject.totalClasses) * 100 : 0}%` }}
                    ></div>
                    <div 
                      className="h-full bg-amber-500" 
                      style={{ width: `${subject.totalClasses > 0 ? (subject.late / subject.totalClasses) * 100 : 0}%` }}
                    ></div>
                    <div 
                      className="h-full bg-blue-500" 
                      style={{ width: `${subject.totalClasses > 0 ? (subject.excused / subject.totalClasses) * 100 : 0}%` }}
                    ></div>
                    <div 
                      className="h-full bg-red-500" 
                      style={{ width: `${subject.totalClasses > 0 ? (subject.absent / subject.totalClasses) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Warning if attendance is low */}
                {subject.percentage < 75 && (
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle size={16} className="text-amber-600 mr-2" />
                      <span className="text-sm text-amber-700">
                        Attendance is below 75%. You need to attend{' '}
                        <span className="font-semibold">{classesNeeded > 0 ? classesNeeded : 0}</span>{' '}
                        more classes to reach safe status.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Attendance Log */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Daily Attendance</h2>
            <p className="text-sm text-gray-500 mt-1">Choose a recorded date to see that day's classes.</p>
          </div>
          {availableDates.length > 0 && (
            <label className="block min-w-64">
              <span className="block text-sm font-medium text-gray-700 mb-2">Attendance date</span>
              <select
                value={selectedLogDate}
                onChange={(event) => setSelectedLogDate(event.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                {availableDates.map(date => (
                  <option key={date} value={date}>
                    {new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {dailyLogs.length > 0 ? (
          selectedDay && <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3 bg-gray-50 p-2 rounded">
                  <div className="flex items-center">
                    <Calendar size={18} className="text-gray-500 mr-2" />
                    <span className="font-medium text-gray-900">
                      {new Date(`${selectedDay.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedDay.subjects.map((subject, sIndex) => (
                    <div key={sIndex} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-white">
                      <div>
                        <div className="font-medium text-gray-900">{subject.name}</div>
                        <div className="text-xs text-gray-500">{subject.code}</div>
                        {subject.remarks && <div className="text-xs text-gray-400 mt-1 italic">"{subject.remarks}"</div>}
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(subject.status)}`}>
                        {subject.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No attendance records found.
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAttendance;
