import { Download, BarChart3, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { subjectService } from '../../services/subjectService';
import { attendanceService } from '../../services/attendanceService';

interface Subject {
  id: number;
  code: string;
  name: string;
  department: string;
}

const Reports = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [records, setRecords] = useState<any[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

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

  const handleGenerateReport = async () => {
    if (selectedSubject === 'all') {
      setError('Please select a subject first.');
      return;
    }

    try {
      setIsGenerating(true);
      setError('');
      const response = await attendanceService.getAttendanceBySubject(
        selectedSubject,
        startDate || undefined,
        endDate || undefined,
      );
      setRecords(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCSV = () => {
    if (records.length === 0) return;
    
    // Header
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Date,Student Name,Roll Number,Status,Marked By\n';
    
    // Rows
    records.forEach(r => {
      const date = r.date || '';
      const name = r.studentName || '';
      const rollNumber = r.rollNumber || '';
      const status = r.status || '';
      const markedBy = r.markedByName || '';
      csvContent += `"${date}","${name}","${rollNumber}","${status}","${markedBy}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_Report_Subject_${selectedSubject}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading reports...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Reports</h1>
        <p className="text-gray-600 mt-2">Generate and export student attendance logs</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
          <AlertCircle className="mr-2" size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Controls Card */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Select report data</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">Select Subject...</option>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.id}>
                  {subject.code} - {subject.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From date</label>
            <input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} max={endDate || undefined} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">To date</label>
            <input type="date" value={endDate} onChange={event => setEndDate(event.target.value)} min={startDate || undefined} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleGenerateReport}
              disabled={selectedSubject === 'all' || isGenerating}
              className="btn-primary flex items-center disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="animate-spin mr-2" size={18} /> : <BarChart3 className="mr-2" size={18} />}
              Generate Report
            </button>
            <button
              onClick={handleExportCSV}
              disabled={records.length === 0}
              className="btn-secondary flex items-center disabled:opacity-50"
            >
              <Download className="mr-2" size={18} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {records.length > 0 && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Roll Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Marked By
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {records.map((r, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {r.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {r.studentName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {r.rollNumber || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        r.status === 'PRESENT' ? 'bg-green-100 text-green-800' :
                        r.status === 'ABSENT' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {r.markedByName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
