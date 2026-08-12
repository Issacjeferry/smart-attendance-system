import { Search, Mail, Trash2, Loader2, AlertCircle, Upload, Download, FileSpreadsheet, CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { userService } from '../../services/userService';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string;
  rollNumber?: string;
  employeeId?: string;
}

interface ImportRowResult { row: number; email: string; success: boolean; message: string }
interface ImportResult { totalRows: number; created: number; failed: number; results: ImportRowResult[] }

const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError('');
      const roleFilter = selectedRole === 'all' ? undefined : selectedRole;
      const response = await userService.getAllUsers(roleFilter, searchTerm || undefined);
      setUsers(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load system users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Delay search request to prevent excessive API requests
    const delayDebounceFn = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedRole]);

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}"?`)) return;

    try {
      setError('');
      await userService.deleteUser(id);
      setStatusMessage(`User "${name}" deleted successfully.`);
      setUsers(prev => prev.filter(u => u.id !== id));
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  const parsePreview = (text: string) => text.split(/\r?\n/).filter(Boolean).slice(0, 6)
    .map(line => line.split(',').map(value => value.trim().replace(/^"|"$/g, '')));

  const handleCsvSelected = async (file?: File) => {
    setImportResult(null);
    setError('');
    if (!file) { setCsvFile(null); setCsvPreview([]); return; }
    if (!file.name.toLowerCase().endsWith('.csv')) { setError('Please select a .csv file'); return; }
    if (file.size > 2 * 1024 * 1024) { setError('CSV file must be 2 MB or smaller'); return; }
    setCsvFile(file);
    setCsvPreview(parsePreview(await file.text()));
  };

  const handleBulkImport = async () => {
    if (!csvFile) return;
    if (!window.confirm(`Create users from ${csvFile.name}? Existing emails and invalid rows will be skipped.`)) return;
    try {
      setIsImporting(true); setError('');
      const response = await userService.bulkImport(csvFile);
      setImportResult(response.data);
      setStatusMessage(`${response.data.created} user${response.data.created === 1 ? '' : 's'} created successfully.`);
      await fetchUsers();
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || 'Bulk import failed');
    } finally { setIsImporting(false); }
  };

  const downloadTemplate = () => {
    const csv = [
      'name,email,password,role,department,rollNumber,year,semester,section,employeeId,designation',
      'Student Name,student@example.edu,ChangeMe123,STUDENT,CSE,CSE001,1,1,A,,',
      'Faculty Name,faculty@example.edu,ChangeMe123,FACULTY,CSE,,,,,FAC001,Assistant Professor'
    ].join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'bulk-users-template.csv'; link.click(); URL.revokeObjectURL(link.href);
  };

  const getRoleColor = (role: string) => {
    switch (role.toUpperCase()) {
      case 'ADMIN': return 'bg-purple-100 text-purple-800';
      case 'FACULTY': return 'bg-blue-100 text-blue-800';
      case 'STUDENT': return 'bg-green-100 text-green-800';
      case 'HOD': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-2">Manage all system users and their permissions</p>
          </div>
        </div>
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

      <div className="card border-l-4 border-primary-500">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="text-primary-600" size={24} />
              <h2 className="text-xl font-bold text-gray-900">Bulk user import</h2>
            </div>
            <p className="text-sm text-gray-600 mt-2 max-w-2xl">
              Create up to 1,000 students, faculty, HODs, or administrators from one CSV. Invalid and duplicate rows are safely skipped and reported.
            </p>
            <p className="text-xs text-amber-700 bg-amber-50 rounded-md px-3 py-2 mt-3 inline-block">
              Passwords are imported securely and never displayed in the preview. Ask users to change temporary passwords.
            </p>
          </div>
          <button onClick={downloadTemplate} className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
            <Download size={17} /> Download template
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <label className="lg:col-span-2 border-2 border-dashed border-gray-300 hover:border-primary-400 rounded-xl p-6 text-center cursor-pointer bg-gray-50">
            <Upload className="mx-auto text-gray-400" size={30} />
            <span className="block mt-2 font-semibold text-gray-800">{csvFile ? csvFile.name : 'Choose a CSV file'}</span>
            <span className="block text-xs text-gray-500 mt-1">Maximum 2 MB • CSV only</span>
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={e => handleCsvSelected(e.target.files?.[0])} />
          </label>
          <button disabled={!csvFile || isImporting} onClick={handleBulkImport} className="rounded-xl bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white font-semibold flex items-center justify-center gap-2 min-h-24">
            {isImporting ? <Loader2 className="animate-spin" size={21} /> : <Upload size={21} />}
            {isImporting ? 'Importing…' : 'Validate & create users'}
          </button>
        </div>

        {csvPreview.length > 1 && (
          <div className="mt-5 overflow-x-auto border rounded-lg">
            <div className="px-4 py-2 bg-gray-50 text-sm font-semibold">Preview — first {csvPreview.length - 1} data rows</div>
            <table className="min-w-full text-sm">
              <thead><tr>{csvPreview[0].filter(h => h.toLowerCase() !== 'password').map(h => <th key={h} className="text-left px-3 py-2 border-t">{h}</th>)}</tr></thead>
              <tbody>{csvPreview.slice(1).map((row, index) => <tr key={index} className="border-t">{csvPreview[0].map((header, column) => header.toLowerCase() === 'password' ? null : <td key={header} className="px-3 py-2 whitespace-nowrap">{row[column] || '—'}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}

        {importResult && (
          <div className="mt-5">
            <div className="flex gap-3 text-sm font-semibold mb-3">
              <span className="text-green-700">{importResult.created} created</span><span className="text-red-700">{importResult.failed} failed</span><span className="text-gray-600">{importResult.totalRows} total</span>
            </div>
            <div className="max-h-48 overflow-y-auto border rounded-lg divide-y">
              {importResult.results.map(result => <div key={result.row} className="px-3 py-2 flex items-center gap-2 text-sm">
                {result.success ? <CheckCircle2 size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-600" />}
                <span className="font-mono text-xs">Row {result.row}</span><span className="font-medium">{result.email || 'No email'}</span><span className="text-gray-600">— {result.message}</span>
              </div>)}
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Users</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Search by name, email..."
              />
            </div>
          </div>

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Roles</option>
              <option value="admin">Administrator</option>
              <option value="faculty">Faculty</option>
              <option value="student">Student</option>
              <option value="hod">HOD</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading system users...</span>
        </div>
      ) : (
        /* Users Table */
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role & Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Identifier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-600 font-semibold">
                            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail size={14} className="mr-2" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`px-3 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                        <div className="text-sm text-gray-900">
                          {user.department || '-'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-950 font-mono">
                        {user.rollNumber || user.employeeId || '-'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {user.rollNumber ? 'Roll Number' : user.employeeId ? 'Employee ID' : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500 font-medium">
                      No users found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
