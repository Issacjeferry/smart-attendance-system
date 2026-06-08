import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import Layout from '../layout/Layout';
import StudentLayout from '../layout/StudentLayout';
import AdminLayout from '../layout/AdminLayout';

interface Props {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

const ProtectedRoute: React.FC<Props> = ({ children, requiredRole }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // HOD can access ADMIN routes
    if (!(requiredRole === UserRole.ADMIN && user.role === UserRole.HOD)) {
      switch (user.role) {
        case UserRole.STUDENT:
          return <Navigate to="/student/dashboard" replace />;
        case UserRole.ADMIN:
        case UserRole.HOD:
          return <Navigate to="/admin/dashboard" replace />;
        default:
          return <Navigate to="/dashboard" replace />;
      }
    }
  }

  switch (user.role) {
    case UserRole.STUDENT:
      return <StudentLayout>{children}</StudentLayout>;
    case UserRole.ADMIN:
    case UserRole.HOD:
      return <AdminLayout>{children}</AdminLayout>;
    default:
      return <Layout>{children}</Layout>;
  }
};

export default ProtectedRoute;
