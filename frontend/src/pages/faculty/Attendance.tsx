import { Calendar, Clock, UserCheck, Save, Filter, Users, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { subjectService } from '../../services/subjectService';
import { userService } from '../../services/userService';
import { attendanceService } from '../../services/attendanceService';

const Attendance = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [subjects, setSubjects] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceStatus, setAttendanceStatus] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState({ show: false, success: false, message: '' });
  const [selectedSection, setSelectedSection] = useState('all');

  // Fetch faculty's subjects on mount
  useEffect(() => {
    const fetchSubjects = async () => {
      if (!user?.id) return;
      try {
        setIsLoading(true);
        const response = await subjectService.getSubjectsByFaculty(user.id);
        setSubjects(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load subjects');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSubjects();
  }, [user?.id]);

  // Fetch students when subject changes
  useEffect(() => {
    const fetchStudentsForSubject = async () => {
      if (selectedSubject === 'all') {
        setStudents([]);
        setAttendanceStatus({});
        return;
      }
      
      const subj = subjects.find(s => s.id.toString() === selectedSubject);
      if (!subj) return;

      try {
        setError('');
        const [response, existingResponse] = await Promise.all([
          userService.getAllUsers('STUDENT'),
          attendanceService.getAttendanceBySubject(selectedSubject, selectedDate, selectedDate)
        ]);
        // Filter students matching the subject's department, year, and semester
        const filtered = response.data.filter((student: any) => 
          student.department === subj.department &&
          student.year === subj.year &&
          student.semester === subj.semester
        );
        setStudents(filtered);
        
        // Load the selected day's saved values. Students without a record start as present.
        const existingByStudent = new Map(existingResponse.data.map(record => [record.studentId, record.status]));
        const initialStatus: Record<number, string> = {};
        filtered.forEach((student: any) => {
          initialStatus[student.id] = existingByStudent.get(student.id) || 'PRESENT';
        });
        setAttendanceStatus(initialStatus);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load students for this subject');
      }
    };

    fetchStudentsForSubject();
  }, [selectedSubject, selectedDate, subjects]);

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleBulkAction = (status: string) => {
    const newStatus: Record<number, string> = {};
    students.forEach(student => {
      newStatus[student.id] = status;
    });
    setAttendanceStatus(newStatus);
  };

  const handleSaveAttendance = async () => {
    if (selectedSubject === 'all') {
      setSaveStatus({ show: true, success: false, message: 'Please select a subject first.' });
      return;
    }

    try {
      const records = Object.entries(attendanceStatus).map(([studentId, status]) => ({
        studentId: parseInt(studentId),
        status,
        remarks: ''
      }));

      await attendanceService.markBulkAttendance({
        subjectId: parseInt(selectedSubject),
        date: selectedDate,
        attendances: records
      });

      setSaveStatus({ show: true, success: true, message: `Attendance saved successfully for ${selectedDate}!` });
      setTimeout(() => setSaveStatus({ show: false, success: false, message: '' }), 3000);
    } catch (err: unknown) {
      setSaveStatus({ show: true, success: false, message: err instanceof Error ? err.message : 'Failed to save attendance' });
    }
  };

  const getAttendanceSummary = () => {
    const total = students.length;
    const present = Object.values(attendanceStatus).filter(s => s === 'PRESENT').length;
    const absent = Object.values(attendanceStatus).filter(s => s === 'ABSENT').length;
    const late = Object.values(attendanceStatus).filter(s => s === 'LATE').length;
    const excused = Object.values(attendanceStatus).filter(s => s === 'EXCUSED').length;
    
    return { total, present, absent, late, excused };
  };

  const filteredStudentsBySection = students.filter(student => 
    selectedSection === 'all' || student.section === selectedSection
  );

  const summary = getAttendanceSummary();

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
            <p className="text-gray-600 mt-2">Mark and manage daily student attendance</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={handleSaveAttendance}
              className="btn-primary flex items-center"
            >
              <Save size={18} className="mr-2" />
              Save Attendance
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center mb-4">
          <AlertCircle className="mr-2" size={20} />
          <span>{error}</span>
        </div>
      )}

      {saveStatus.show && (
        <div className={`p-4 rounded-lg flex items-center ${
          saveStatus.success ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <AlertCircle className="mr-2" size={20} />
          <span>{saveStatus.message}</span>
        </div>
      )}

      {/* Controls Card */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Date Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar size={16} className="inline mr-2" />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Subject Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock size={16} className="inline mr-2" />
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">Select Subject...</option>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.id}>
                  {subject.code} - {subject.name} (Year {subject.year}, Sem {subject.semester})
                </option>
              ))}
            </select>
          </div>

          {/* Bulk Actions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users size={16} className="inline mr-2" />
              Bulk Actions
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => handleBulkAction('PRESENT')}
                disabled={selectedSubject === 'all'}
                className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 disabled:opacity-50"
              >
                All Present
              </button>
              <button
                onClick={() => handleBulkAction('ABSENT')}
                disabled={selectedSubject === 'all'}
                className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 disabled:opacity-50"
              >
                All Absent
              </button>
            </div>
          </div>

          {/* Filter by Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={16} className="inline mr-2" />
              Filter by Section
            </label>
            <select 
              value={selectedSection} 
              onChange={(e) => setSelectedSection(e.target.value)}
              disabled={selectedSubject === 'all'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>
        </div>
      </div>

      {selectedSubject !== 'all' && (
        <>
          {/* Attendance Summary */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-gray-100 rounded-lg mr-4">
                  <Users className="text-gray-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg mr-4">
                  <UserCheck className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Present</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.present}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-red-100 rounded-lg mr-4">
                  <UserCheck className="text-red-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Absent</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.absent}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-amber-100 rounded-lg mr-4">
                  <Clock className="text-amber-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Late</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.late}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg mr-4">
                  <UserCheck className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Excused</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.excused}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Roll Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Section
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
                  {filteredStudentsBySection.map((student) => {
                    const currentStatus = attendanceStatus[student.id] || 'PRESENT';
                    
                    return (
                      <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-mono text-gray-900">
                            {student.rollNumber || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {student.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            Section {student.section || 'A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            currentStatus === 'PRESENT' 
                              ? 'bg-green-100 text-green-800'
                              : currentStatus === 'ABSENT'
                              ? 'bg-red-100 text-red-800'
                              : currentStatus === 'LATE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {currentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleStatusChange(student.id, 'PRESENT')}
                              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                currentStatus === 'PRESENT'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, 'ABSENT')}
                              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                currentStatus === 'ABSENT'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-red-100 text-red-700 hover:bg-red-200'
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, 'LATE')}
                              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                currentStatus === 'LATE'
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              }`}
                            >
                              Late
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, 'EXCUSED')}
                              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                currentStatus === 'EXCUSED'
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              }`}
                            >
                              Excused
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredStudentsBySection.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No students in this section.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {selectedSubject === 'all' && (
        <div className="card text-center py-12 text-gray-500">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-lg font-medium">No Subject Selected</p>
          <p className="text-sm mt-1">Please select a subject from the controls above to start marking attendance.</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;
