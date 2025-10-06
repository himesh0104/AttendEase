import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './contexts/AuthContext';
import { FacultyProvider } from './contexts/FacultyContext';
import AdminLayout from './layouts/AdminLayout';

// Protected Route component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white">Loading...</p>
        </div>
  </div>
);
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Replace direct imports with lazy imports
const LoginPage = lazy(() => import('./pages/LoginPage'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const FacultyDashboard = lazy(() => import('./pages/FacultyDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NewSignUpPage = lazy(() => import('./pages/NewSignUpPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const UserManagement = lazy(() => import('./pages/UserManagement'));
const AdminClassManagement = lazy(() => import('./pages/AdminClassManagement'));
const AttendanceOversight = lazy(() => import('./pages/AttendanceOversight'));
const LeaveEnrollmentRequests = lazy(() => import('./pages/LeaveEnrollmentRequests'));
const AnnouncementsNotifications = lazy(() => import('./pages/AnnouncementsNotifications'));
const SystemSettingsSecurity = lazy(() => import('./pages/SystemSettingsSecurity'));
const AnalyticsReports = lazy(() => import('./pages/AnalyticsReports'));
const SupportFeedback = lazy(() => import('./pages/SupportFeedback'));
const NotFound = lazy(() => import('./pages/NotFound'));

const App = () => {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-center space-y-4"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div><p className="text-white">Loading...</p></div></div>}>
      <Routes>
          <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/create-account" element={<NewSignUpPage />} />
        <Route
          path="/student/*"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
            <StudentDashboard />
          </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/*"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']}>
              <FacultyProvider>
                <FacultyDashboard />
              </FacultyProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
            <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <UserManagement />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/class-course-management"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <AdminClassManagement />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/attendance"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <AttendanceOversight />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/requests"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <LeaveEnrollmentRequests />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/announcements"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <AnnouncementsNotifications />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <SystemSettingsSecurity />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <AnalyticsReports />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/support"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <SupportFeedback />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      <Toaster position="top-right" />
    </div>
  );
};

export default App;
