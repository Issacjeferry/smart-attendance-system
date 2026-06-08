import { Award, BarChart3, Edit, Trash2, Loader2, AlertCircle, PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { subjectService } from '../../services/subjectService';
import { userService } from '../../services/userService';
import { markService } from '../../services/markService';

interface Subject {
  id: number;
  code: string;
  name: string;
  department: string;
  year: number;
  semester: number;
}

interface Student {
  id: number;
  name: string;
  rollNumber: string;
  email: string;
}

const Marks = () => {
  const { user } = useAuth();
  const [selectedExam, setSelectedExam] = useState('INTERNAL1');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add/Edit Grade modal/form state
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [editingMarkId, setEditingMarkId] = useState<number | null>(null);
  const [marksValue, setMarksValue] = useState('');
  const [totalMarksValue, setTotalMarksValue] = useState('50');
  const [commentsValue, setCommentsValue] = useState('');
  const [actionStatus, setActionStatus] = useState({ show: false, success: false, message: '' });

  const exams = [
    { id: 'INTERNAL1', name: 'Internal Exam 1', totalMarks: 50 },
    { id: 'INTERNAL2', name: 'Internal Exam 2', totalMarks: 50 },
    { id: 'ASSIGNMENT', name: 'Assignment', totalMarks: 20 },
    { id: 'PROJECT', name: 'Project', totalMarks: 100 },
    { id: 'QUIZ', name: 'Quiz', totalMarks: 10 },
  ];

  // Fetch subjects
  useEffect(() => {
    const fetchSubjects = async () => {
      if (!user?.id) return;
      try {
        setIsLoading(true);
        const response = await subjectService.getSubjectsByFaculty(user.id);
        setSubjects(response.data);
        if (response.data.length > 0) {
          setSelectedSubject(response.data[0].id.toString());
        }
      } catch (err: unknown) {
        setActionStatus({
          show: true,
          success: false,
          message: err instanceof Error ? err.message : 'Failed to load subjects'
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchSubjects();
  }, [user?.id]);

  // Fetch students and marks when subject or exam changes
  useEffect(() => {
    const fetchMarksAndStudents = async () => {
      if (selectedSubject === 'all') {
        setStudents([]);
        setMarks([]);
        return;
      }

      const subj = subjects.find(s => s.id.toString() === selectedSubject);
      if (!subj) return;

      try {
        setActionStatus({ show: false, success: false, message: '' });
        const [studentsRes, marksRes] = await Promise.all([
          userService.getAllUsers('STUDENT'),
          markService.getMarksBySubject(parseInt(selectedSubject))
        ]);

        const filteredStudents = studentsRes.data.filter((student: any) => 
          student.department === subj.department &&
          student.year === subj.year &&
          student.semester === subj.semester
        );

        setStudents(filteredStudents);
        setMarks(marksRes.data);
      } catch (err: unknown) {
        setActionStatus({
          show: true,
          success: false,
          message: err instanceof Error ? err.message : 'Failed to load student marks'
        });
      }
    };

    fetchMarksAndStudents();
  }, [selectedSubject, selectedExam, subjects]);

  const handleEdit = (studentId: number, markId: number | null, currentMarks?: number, totalMarks?: number, comment?: string) => {
    setEditingStudentId(studentId);
    setEditingMarkId(markId);
    setMarksValue(currentMarks ? currentMarks.toString() : '');
    setTotalMarksValue(totalMarks ? totalMarks.toString() : exams.find(e => e.id === selectedExam)?.totalMarks.toString() || '50');
    setCommentsValue(comment || '');
  };

  const handleSaveGrade = async () => {
    if (!editingStudentId) return;

    try {
      const payload = {
        studentId: editingStudentId,
        subjectId: parseInt(selectedSubject),
        examType: selectedExam,
        marksObtained: parseFloat(marksValue),
        totalMarks: parseFloat(totalMarksValue),
        comments: commentsValue
      };

      if (editingMarkId) {
        // Update existing mark
        await markService.updateMark(editingMarkId, payload);
        setActionStatus({ show: true, success: true, message: 'Marks updated successfully!' });
      } else {
        // Create new mark
        await markService.addMark(payload);
        setActionStatus({ show: true, success: true, message: 'Marks added successfully!' });
      }

      // Refresh marks list
      const marksRes = await markService.getMarksBySubject(parseInt(selectedSubject));
      setMarks(marksRes.data);

      setEditingStudentId(null);
      setEditingMarkId(null);
      setTimeout(() => setActionStatus({ show: false, success: false, message: '' }), 3000);
    } catch (err: unknown) {
      setActionStatus({ show: true, success: false, message: err instanceof Error ? err.message : 'Failed to save marks' });
    }
  };

  const handleDeleteMark = async (markId: number) => {
    if (!window.confirm('Are you sure you want to delete these marks?')) return;

    try {
      await markService.deleteMark(markId);
      setActionStatus({ show: true, success: true, message: 'Marks deleted successfully!' });

      // Refresh marks list
      const marksRes = await markService.getMarksBySubject(parseInt(selectedSubject));
      setMarks(marksRes.data);
      setTimeout(() => setActionStatus({ show: false, success: false, message: '' }), 3000);
    } catch (err: unknown) {
      setActionStatus({ show: true, success: false, message: err instanceof Error ? err.message : 'Failed to delete marks' });
    }
  };

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: 'A+', color: 'bg-green-100 text-green-800' };
    if (percentage >= 80) return { grade: 'A', color: 'bg-green-100 text-green-800' };
    if (percentage >= 70) return { grade: 'B', color: 'bg-blue-100 text-blue-800' };
    if (percentage >= 60) return { grade: 'C', color: 'bg-amber-100 text-amber-800' };
    if (percentage >= 50) return { grade: 'D', color: 'bg-orange-100 text-orange-800' };
    return { grade: 'F', color: 'bg-red-100 text-red-800' };
  };

  const calculateStats = () => {
    const relevantMarks = marks.filter(m => m.examType === selectedExam);
    if (relevantMarks.length === 0) {
      return { average: 0, highest: 0, lowest: 0, passed: 0, total: 0 };
    }

    const percentages = relevantMarks.map(m => (m.marksObtained / m.totalMarks) * 100);
    const average = percentages.reduce((a, b) => a + b, 0) / percentages.length;
    const highest = Math.max(...percentages);
    const lowest = Math.min(...percentages);
    const passed = percentages.filter(p => p >= 50).length;
    
    return { average, highest, lowest, passed, total: relevantMarks.length };
  };

  const stats = calculateStats();
  const currentExam = exams.find(e => e.id === selectedExam);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading marks data...</span>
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
            <h1 className="text-3xl font-bold text-gray-900">Internal Marks Management</h1>
            <p className="text-gray-600 mt-2">Manage internal examination marks for subjects you teach</p>
          </div>
        </div>
      </div>

      {actionStatus.show && (
        <div className={`p-4 rounded-lg flex items-center ${
          actionStatus.success ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <AlertCircle className="mr-2" size={20} />
          <span>{actionStatus.message}</span>
        </div>
      )}

      {/* Controls and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        {/* Controls Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
            
            {/* Subject */}
            <div className="mb-4">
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

            {/* Exam Type */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Exam Type</label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                disabled={selectedSubject === 'all'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                {exams.map(exam => (
                  <option key={exam.id} value={exam.id}>
                    {exam.name}
                  </option>
                ))}
              </select>
            </div>

            {currentExam && selectedSubject !== 'all' && (
              <div className="mt-6 p-4 bg-primary-50 rounded-lg border border-primary-200 text-sm">
                <h3 className="font-medium text-primary-900 mb-1">{currentExam.name}</h3>
                <p className="text-primary-700">Default Total Marks: {currentExam.totalMarks}</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg mr-4">
                  <BarChart3 className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Average Marks</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.average.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg mr-4">
                  <Award className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Highest Score</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.highest.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-amber-100 rounded-lg mr-4">
                  <Award className="text-amber-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lowest Score</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.lowest.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg mr-4">
                  <Award className="text-purple-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Graded Ratio</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.total} / {students.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedSubject !== 'all' ? (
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
                    Marks Obtained
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Percentage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comments
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => {
                  const studentMark = marks.find(m => m.studentId === student.id && m.examType === selectedExam);
                  const isEditing = editingStudentId === student.id;

                  const percentage = studentMark ? (studentMark.marksObtained / studentMark.totalMarks) * 100 : 0;
                  const gradeInfo = studentMark ? getGrade(percentage) : null;

                  return (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono text-gray-900">{student.rollNumber || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{student.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              value={marksValue}
                              onChange={(e) => setMarksValue(e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="Marks"
                            />
                            <span className="text-gray-500">/</span>
                            <input
                              type="number"
                              value={totalMarksValue}
                              onChange={(e) => setTotalMarksValue(e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="Total"
                            />
                          </div>
                        ) : (
                          <div className="text-sm text-gray-900">
                            {studentMark ? `${studentMark.marksObtained} / ${studentMark.totalMarks}` : 'Not Graded'}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {studentMark && !isEditing ? (
                          <div className="text-sm text-gray-900">{percentage.toFixed(1)}%</div>
                        ) : (
                          <div className="text-sm text-gray-500">-</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {gradeInfo && !isEditing ? (
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${gradeInfo.color}`}>
                            {gradeInfo.grade}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="text"
                            value={commentsValue}
                            onChange={(e) => setCommentsValue(e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="Optional comment"
                          />
                        ) : (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {studentMark?.comments || '-'}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {isEditing ? (
                          <div className="flex space-x-2">
                            <button
                              onClick={handleSaveGrade}
                              className="text-green-600 hover:text-green-800"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditingStudentId(null);
                                setEditingMarkId(null);
                              }}
                              className="text-gray-600 hover:text-gray-800"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex space-x-3">
                            <button
                              onClick={() => handleEdit(
                                student.id,
                                studentMark?.id || null,
                                studentMark?.marksObtained,
                                studentMark?.totalMarks,
                                studentMark?.comments
                              )}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              {studentMark ? <Edit size={16} /> : <PlusCircle size={16} />}
                            </button>
                            {studentMark && (
                              <button
                                onClick={() => handleDeleteMark(studentMark.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12 text-gray-500">
          <Award size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-lg font-medium">No Subject Selected</p>
          <p className="text-sm mt-1">Please select a subject from the controls above to start managing marks.</p>
        </div>
      )}
    </div>
  );
};

export default Marks;