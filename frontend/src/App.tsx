import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { UserRole } from './types';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/faculty/Students';
import Attendance from './pages/faculty/Attendance';
import Marks from './pages/faculty/Marks';
import Reports from './pages/faculty/Reports';

import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';
import StudentMarks from './pages/student/Marks';
import StudentProfile from './pages/student/Profile';
import StudentRecoveryPlanner from './pages/student/RecoveryPlanner';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminSubjects from './pages/admin/Subjects';
import AdminInterventions from './pages/admin/Interventions';
import AdminAttendanceControl from './pages/admin/AttendanceControl';
import AdminAcademicOperations from './pages/admin/AcademicOperations';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* FACULTY */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole={UserRole.FACULTY}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/faculty/students"
          element={
            <ProtectedRoute requiredRole={UserRole.FACULTY}>
              <Students />
            </ProtectedRoute>
          }
        />

        <Route
          path="/faculty/attendance"
          element={
            <ProtectedRoute requiredRole={UserRole.FACULTY}>
              <Attendance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/faculty/marks"
          element={
            <ProtectedRoute requiredRole={UserRole.FACULTY}>
              <Marks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/faculty/reports"
          element={
            <ProtectedRoute requiredRole={UserRole.FACULTY}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* STUDENT */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute requiredRole={UserRole.STUDENT}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/attendance"
          element={
            <ProtectedRoute requiredRole={UserRole.STUDENT}>
              <StudentAttendance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/marks"
          element={
            <ProtectedRoute requiredRole={UserRole.STUDENT}>
              <StudentMarks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/profile"
          element={
            <ProtectedRoute requiredRole={UserRole.STUDENT}>
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route path="/student/recovery-planner" element={<ProtectedRoute requiredRole={UserRole.STUDENT}><StudentRecoveryPlanner /></ProtectedRoute>} />

        {/* ADMIN */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/subjects"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminSubjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/interventions"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminInterventions />
            </ProtectedRoute>
          }
        />
        <Route path="/admin/attendance" element={<ProtectedRoute requiredRole={UserRole.ADMIN}><AdminAttendanceControl /></ProtectedRoute>} />
        <Route path="/admin/academic-operations" element={<ProtectedRoute requiredRole={UserRole.ADMIN}><AdminAcademicOperations /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
