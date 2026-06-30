import { Suspense, lazy, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './contexts/AuthContext';
import { FacultyProvider } from './contexts/FacultyContext';
import Sidebar from './components/ui/Sidebar';
import TopNav from './components/ui/TopNav';
import AIChatPanel from './components/ui/AIChatPanel';

// Protected Route component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0B0F19',
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{
            width: 40, height: 40,
            borderRadius: '50%',
            border: '3px solid rgba(99, 102, 241, 0.2)',
            borderTopColor: '#6366F1',
          }}
        />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

// Lazy loaded pages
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
const MarkAttendance = lazy(() => import('./pages/MarkAttendance'));
const CopilotPage = lazy(() => import('./pages/CopilotPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Page transition wrapper
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    style={{ flex: 1, overflow: 'auto' }}
  >
    {children}
  </motion.div>
);

// Loading skeleton
const LoadingSkeleton = () => (
  <div style={{
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#0B0F19',
  }}>
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      style={{
        width: 40, height: 40,
        borderRadius: '50%',
        border: '3px solid rgba(99, 102, 241, 0.2)',
        borderTopColor: '#6366F1',
      }}
    />
  </div>
);

// Dashboard Layout with Sidebar + TopNav
const DashboardLayout = ({ children, userRole }) => {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const location = useLocation();

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0B0F19' }}>
      <Sidebar
        userRole={userRole || user?.role || 'STUDENT'}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopNav user={user} onChatToggle={() => setChatOpen(!chatOpen)} />
        <Suspense fallback={<LoadingSkeleton />}>
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <div style={{ padding: '32px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
                {children}
              </div>
            </PageTransition>
          </AnimatePresence>
        </Suspense>
      </div>
      <AIChatPanel isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
};

const App = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#0B0F19' }}>
      <Suspense fallback={<LoadingSkeleton />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/create-account" element={<NewSignUpPage />} />

          {/* Student routes */}
          <Route path="/student-dashboard" element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <DashboardLayout userRole="STUDENT">
                <StudentDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Faculty routes */}
          <Route path="/faculty-dashboard" element={
            <ProtectedRoute allowedRoles={['FACULTY']}>
              <DashboardLayout userRole="FACULTY">
                <FacultyProvider><FacultyDashboard /></FacultyProvider>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout userRole="ADMIN"><AdminDashboard /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/user-management" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout userRole="ADMIN"><UserManagement /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/class-management" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout userRole="ADMIN"><AdminClassManagement /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout userRole="ADMIN"><SystemSettingsSecurity /></DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Shared authenticated routes */}
          <Route path="/mark-attendance" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY']}>
              <DashboardLayout><MarkAttendance /></DashboardLayout>
            </ProtectedRoute>
          } />

          
          <Route path="/analytics" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'ADMIN']}>
              <DashboardLayout><AnalyticsReports /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/copilot" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'ADMIN']}>
              <DashboardLayout><CopilotPage /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/attendance-oversight" element={
            <ProtectedRoute allowedRoles={['FACULTY', 'ADMIN']}>
              <DashboardLayout><AttendanceOversight /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/announcements" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'ADMIN']}>
              <DashboardLayout><AnnouncementsNotifications /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/leave-requests" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'ADMIN']}>
              <DashboardLayout><LeaveEnrollmentRequests /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/support" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <DashboardLayout><SupportFeedback /></DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Legacy admin routes - redirect */}
          <Route path="/admin/*" element={<Navigate to="/admin-dashboard" replace />} />
          <Route path="/student/*" element={<Navigate to="/student-dashboard" replace />} />
          <Route path="/faculty/*" element={<Navigate to="/faculty-dashboard" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e2538',
            color: '#F9FAFB',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '10px',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.85rem',
          },
        }}
      />
    </div>
  );
};

export default App;
