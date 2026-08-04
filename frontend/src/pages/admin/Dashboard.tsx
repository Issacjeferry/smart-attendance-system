import React, { useEffect, useState } from 'react';
import { Users, Activity, ArrowRight, Loader2, BookOpen, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';

const AdminDashboard: React.FC = () => {
  const [adminData, setAdminData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminOverview = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardService.getAdminOverview();
        setAdminData(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load system overview');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdminOverview();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading system stats...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">System overview and administrative controls.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {adminData?.totalStudents || 0}
              </p>
              <p className="text-xs text-green-600 mt-1">Enrolled in database</p>
            </div>
            <div className="bg-blue-500 p-3 rounded-lg">
              <Users size={20} className="text-white" />
            </div>
          </div>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Faculty</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {adminData?.totalFaculty || 0}
              </p>
              <p className="text-xs text-green-600 mt-1">Teaching staff</p>
            </div>
            <div className="bg-green-500 p-3 rounded-lg">
              <Users size={20} className="text-white" />
            </div>
          </div>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Subjects</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {adminData?.totalSubjects || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">Academic courses</p>
            </div>
            <div className="bg-purple-500 p-3 rounded-lg">
              <BookOpen size={20} className="text-white" />
            </div>
          </div>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Attendance</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {adminData?.averageAttendance != null ? `${adminData.averageAttendance.toFixed(1)}%` : '0%'}
              </p>
              <p className="text-xs text-green-600 mt-1">Overall college rate</p>
            </div>
            <div className="bg-amber-500 p-3 rounded-lg">
              <Activity size={20} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links Section */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link to="/admin/users" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-50 text-primary-600 p-2 rounded-lg">
                <Users size={20} />
              </div>
              <span className="font-medium text-gray-900">Manage Users</span>
            </div>
            <ArrowRight size={16} className="text-gray-400 group-hover:text-primary-600" />
          </Link>
          <Link to="/admin/subjects" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-50 text-primary-600 p-2 rounded-lg">
                <BookOpen size={20} />
              </div>
              <span className="font-medium text-gray-900">Manage Subjects</span>
            </div>
            <ArrowRight size={16} className="text-gray-400 group-hover:text-primary-600" />
          </Link>
          <Link to="/admin/interventions" className="p-4 border border-purple-200 bg-purple-50/50 rounded-lg hover:border-purple-500 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 text-purple-700 p-2 rounded-lg"><HeartHandshake size={20} /></div>
              <div><span className="font-medium text-gray-900">Student Success Center</span><p className="text-xs text-gray-500">Early warning & intervention</p></div>
            </div>
            <ArrowRight size={16} className="text-purple-500" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
