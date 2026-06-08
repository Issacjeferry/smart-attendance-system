import { Award, BookOpen, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { markService } from '../../services/markService';
import type { InternalMark } from '../../types';

const StudentMarks = () => {
  const { user } = useAuth();
  const [marks, setMarks] = useState<InternalMark[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMarks = async () => {
      if (!user?.id) return;
      try {
        setIsLoading(true);
        const response = await markService.getMarksByStudent(user.id);
        setMarks(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load marks details');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMarks();
  }, [user?.id]);

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: 'A+', color: 'bg-green-100 text-green-800' };
    if (percentage >= 80) return { grade: 'A', color: 'bg-green-100 text-green-800' };
    if (percentage >= 70) return { grade: 'B', color: 'bg-blue-100 text-blue-800' };
    if (percentage >= 60) return { grade: 'C', color: 'bg-amber-100 text-amber-800' };
    if (percentage >= 50) return { grade: 'D', color: 'bg-orange-100 text-orange-800' };
    return { grade: 'F', color: 'bg-red-100 text-red-800' };
  };

  const getGradeColorHex = (grade: string) => {
    switch (grade) {
      case 'A+': return 'bg-gradient-to-r from-green-500 to-emerald-500';
      case 'A': return 'bg-gradient-to-r from-green-400 to-emerald-400';
      case 'B': return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'C': return 'bg-gradient-to-r from-amber-400 to-orange-400';
      case 'D': return 'bg-gradient-to-r from-orange-500 to-red-400';
      default: return 'bg-gradient-to-r from-red-500 to-pink-500';
    }
  };

  // Group marks by subject id (using flat MarkResponse DTO fields)
  const groupedMarks = marks.reduce((acc: any, mark: any) => {
    const subjId = mark.subjectId;
    if (!subjId) return acc;
    if (!acc[subjId]) {
      acc[subjId] = {
        id: subjId,
        subjectName: mark.subjectName || 'Unknown Subject',
        code: mark.subjectCode || '',
        internal1: null,
        internal2: null,
        assignment: null,
        project: null,
        quiz: null,
        totalPercentage: 0,
        count: 0
      };
    }
    const item = acc[subjId];
    if (mark.examType === 'INTERNAL1') item.internal1 = `${mark.marksObtained}/${mark.totalMarks}`;
    if (mark.examType === 'INTERNAL2') item.internal2 = `${mark.marksObtained}/${mark.totalMarks}`;
    if (mark.examType === 'ASSIGNMENT') item.assignment = `${mark.marksObtained}/${mark.totalMarks}`;
    if (mark.examType === 'PROJECT') item.project = `${mark.marksObtained}/${mark.totalMarks}`;
    if (mark.examType === 'QUIZ') item.quiz = `${mark.marksObtained}/${mark.totalMarks}`;

    item.totalPercentage += (mark.marksObtained / mark.totalMarks) * 100;
    item.count += 1;
    return acc;
  }, {});

  const subjectList = Object.values(groupedMarks).map((item: any) => {
    const avgPercentage = item.count > 0 ? item.totalPercentage / item.count : 0;
    const gradeInfo = getGrade(avgPercentage);
    return {
      ...item,
      avgPercentage,
      grade: gradeInfo.grade,
      gradeColor: gradeInfo.color
    };
  });

  const overallAvg = subjectList.length > 0
    ? subjectList.reduce((sum, s) => sum + s.avgPercentage, 0) / subjectList.length
    : 0;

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Academic Performance</h1>
        <p className="text-gray-600 mt-2">Track your marks, grades, and academic progress</p>
      </div>

      {/* Overall Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg mr-4">
              <TrendingUp className="text-primary-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Performance</p>
              <p className="text-2xl font-bold text-gray-900">{overallAvg.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <Award className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Overall Grade</p>
              <p className="text-2xl font-bold text-gray-900">{getGrade(overallAvg).grade}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg mr-4">
              <BookOpen className="text-purple-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Graded Subjects</p>
              <p className="text-2xl font-bold text-gray-900">{subjectList.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Marks Table */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Subject Marks</h2>
        {subjectList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Internal 1
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Internal 2
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assignment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Average Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subjectList.map((subject: any) => (
                  <tr key={subject.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{subject.subjectName}</div>
                        <div className="text-sm text-gray-500">{subject.code}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subject.internal1 || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subject.internal2 || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subject.assignment || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subject.project || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 mr-3">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                subject.avgPercentage >= 75 ? 'bg-green-500' : 'bg-blue-500'
                              }`}
                              style={{ width: `${subject.avgPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-gray-800">
                          {subject.avgPercentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full text-white ${getGradeColorHex(subject.grade)}`}>
                        {subject.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 font-medium">
            No academic marks have been graded for you yet.
          </div>
        )}
      </div>

      {/* Grade Summary Card */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Grade Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {['A+', 'A', 'B', 'C', 'D'].map((grade) => {
            const count = subjectList.filter(s => s.grade === grade).length;
            return (
              <div key={grade} className="text-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className={`h-12 w-12 mx-auto rounded-full flex items-center justify-center text-white font-bold text-lg ${getGradeColorHex(grade)}`}>
                  {grade}
                </div>
                <div className="mt-3">
                  <div className="text-xl font-bold text-gray-900">{count}</div>
                  <div className="text-xs text-gray-500">Subjects</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudentMarks;