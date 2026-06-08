import { Users, Mail, BookOpen, Clock, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { userService } from '../../services/userService';

interface StudentInfo {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string;
  rollNumber?: string;
  year?: number;
  semester?: number;
  section?: string;
}

const Profile = () => {
  const [profile, setProfile] = useState<StudentInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await userService.getCurrentUser();
        setProfile(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load profile details');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <span className="ml-3 text-gray-600">Loading profile...</span>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
        <AlertCircle className="mr-2" size={20} />
        <span>{error || 'Profile could not be loaded.'}</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600 mt-2">View your personal and academic enrolment details</p>
      </div>

      <div className="card">
        <div className="flex items-center space-x-6 pb-6 border-b border-gray-100">
          <div className="h-20 w-20 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-bold text-3xl">
              {profile.name ? profile.name.charAt(0).toUpperCase() : 'S'}
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
            <p className="text-sm font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full inline-block mt-1">
              {profile.role}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          <div className="flex items-start space-x-3">
            <Mail className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Email Address</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.email}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Users className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Roll Number</p>
              <p className="text-sm font-medium text-gray-950 font-mono mt-0.5">{profile.rollNumber || 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <BookOpen className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Department</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.department || 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Clock className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Enrolment Class</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">
                {profile.year ? `Year ${profile.year}` : 'N/A'}{profile.semester ? `, Semester ${profile.semester}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Users className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Section</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">
                {profile.section ? `Section ${profile.section}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
