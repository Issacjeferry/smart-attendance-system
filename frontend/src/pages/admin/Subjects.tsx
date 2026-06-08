import { PlusCircle, Edit, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { subjectService } from '../../services/subjectService';
import { userService } from '../../services/userService';
import type { Subject } from '../../types';

const Subjects = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [faculties, setFaculties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1');
  const [semester, setSemester] = useState('1');
  const [credits, setCredits] = useState('4');
  const [totalClasses, setTotalClasses] = useState('40');

  const fetchSubjectsAndFaculties = async () => {
    try {
      setIsLoading(true);
      setError('');
      const [subjectsRes, facultiesRes] = await Promise.all([
        subjectService.getAllSubjects(),
        userService.getAllUsers('FACULTY')
      ]);
      setSubjects(subjectsRes.data);
      setFaculties(facultiesRes.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load subjects and faculty list');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjectsAndFaculties();
  }, []);

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setCode('');
    setName('');
    setDescription('');
    setFacultyId('');
    setDepartment('');
    setYear('1');
    setSemester('1');
    setCredits('4');
    setTotalClasses('40');
  };

  const handleEditSubject = (subj: Subject) => {
    setIsEditing(true);
    setEditingId(subj.id);
    setCode(subj.code);
    setName(subj.name);
    setDescription(subj.description || '');
    setFacultyId(subj.faculty?.id ? subj.faculty.id.toString() : '');
    setDepartment(subj.department);
    setYear(subj.year.toString());
    setSemester(subj.semester.toString());
    setCredits(subj.credits.toString());
    setTotalClasses(subj.totalClasses ? subj.totalClasses.toString() : '40');
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name || !department) {
      setError('Please fill in Code, Name, and Department.');
      return;
    }

    try {
      setError('');
      const payload = {
        code,
        name,
        description,
        department,
        year: parseInt(year),
        semester: parseInt(semester),
        credits: parseInt(credits),
        totalClasses: parseInt(totalClasses),
        faculty: facultyId ? { id: parseInt(facultyId) } : null
      };

      if (isEditing && editingId) {
        await subjectService.updateSubject(editingId, payload);
        setStatusMessage('Subject updated successfully!');
      } else {
        await subjectService.createSubject(payload as any);
        setStatusMessage('Subject created successfully!');
      }

      resetForm();
      fetchSubjectsAndFaculties();
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save subject');
    }
  };

  const handleDeleteSubject = async (id: number, code: string) => {
    if (!window.confirm(`Are you sure you want to delete subject ${code}?`)) return;

    try {
      setError('');
      await subjectService.deleteSubject(id);
      setStatusMessage(`Subject ${code} deleted successfully.`);
      setSubjects(prev => prev.filter(s => s.id !== id));
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete subject');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading courses and classes...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Subject Management</h1>
        <p className="text-gray-600 mt-2">Create and assign subjects to departments and faculty members</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
          <AlertCircle className="mr-2" size={20} />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {isEditing ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <form onSubmit={handleSaveSubject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g. CS301"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g. Database Management Systems"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Optional details..."
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g. Computer Science"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="1">Year 1</option>
                    <option value="2">Year 2</option>
                    <option value="3">Year 3</option>
                    <option value="4">Year 4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="1">Sem 1</option>
                    <option value="2">Sem 2</option>
                    <option value="3">Sem 3</option>
                    <option value="4">Sem 4</option>
                    <option value="5">Sem 5</option>
                    <option value="6">Sem 6</option>
                    <option value="7">Sem 7</option>
                    <option value="8">Sem 8</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Credits</label>
                  <input
                    type="number"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Classes</label>
                  <input
                    type="number"
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Faculty</label>
                <select
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Unassigned</option>
                  {faculties.map(fac => (
                    <option key={fac.id} value={fac.id}>{fac.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-2 pt-2">
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center">
                  <PlusCircle size={16} className="mr-1" />
                  Save Subject
                </button>
                {isEditing && (
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* List Column */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Subject Directory</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Faculty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credits
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {subjects.map((subj) => (
                    <tr key={subj.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900">{subj.name}</div>
                        <div className="text-xs font-mono text-gray-500">{subj.code}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-950">{subj.department}</div>
                        <div className="text-xs text-gray-500">Year {subj.year}, Sem {subj.semester}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {subj.faculty?.name || <span className="text-gray-400 italic">None</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                        {subj.credits}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button onClick={() => handleEditSubject(subj)} className="text-primary-600 hover:text-primary-900">
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDeleteSubject(subj.id, subj.code)} className="text-red-600 hover:text-red-900">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {subjects.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No subjects created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subjects;
