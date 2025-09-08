import React from 'react';
import {useEffect, useCallback} from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useStudent } from '../contexts/StudentContext';
import { 
  BookOpen, 
  Bell,
  User,
  CalendarX, 
  LogOut,
  Loader2,
  QrCode,
  TrendingUp,
  InfoIcon,
  Sparkles
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Clock } from 'lucide-react';
import { Calendar } from 'lucide-react';
import CoursesTab from '../components/student/CoursesTab';
import AttendanceTab from '../components/student/AttendanceTab';
import QRScanner from '../components/student/QRScanner';
import AnnouncementsTab from '../components/student/AnnouncementsTab';
import LeaveRequestsTab from '../components/student/LeaveRequestsTab';
import SettingsModal from '../components/student/SettingsModal';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { 
    profile, 
    courses, 
    attendance, 
    scanHistory, 
    statistics,
    todayClasses,
    loading, 
    error,
    fetchProfile,
    fetchCourses,
    fetchAttendance,
    fetchScanHistory,
    fetchStatistics,
    fetchAnnouncements,
    fetchLeaveRequests,
    fetchTodayClasses,
    isLoading,
    selectedDate,
    setSelectedDate,
    getAttendanceStats
  } = useStudent();

  const fetchProfileCallback = useCallback(() => {
    // Implementation of fetchProfile
  }, []);

  const fetchCoursesCallback = useCallback(() => {
    // Implementation of fetchCourses
  }, []);

  const fetchAttendanceCallback = useCallback(() => {
    // Implementation of fetchAttendance
  }, []);

  const fetchScanHistoryCallback = useCallback(() => {
    // Implementation of fetchScanHistory
  }, []);

  const fetchStatisticsCallback = useCallback(() => {
    // Implementation of fetchStatistics
  }, []);

  // Calculate overall statistics from course-specific data
  const overallStats = React.useMemo(() => {
    const stats = getAttendanceStats();
    
    // Calculate present today (from today's classes)
    const presentToday = todayClasses.filter(course => course.attendanceStatus === 'present').length;

    return {
      attendanceRate: stats.overall.percentage,
      presentToday,
      totalAbsences: stats.overall.absent
    };
  }, [getAttendanceStats, todayClasses]);

  useEffect(() => {
    console.log('[StudentDashboard] Initializing...', {
      user,
      loading,
      error,
      profile,
      coursesCount: courses?.length,
      attendanceCount: attendance?.length,
      scanHistoryCount: scanHistory?.length
    });
  }, [user, loading, error, profile, courses, attendance, scanHistory]);

  useEffect(() => {
    console.log('[StudentDashboard] Initializing...', { user });
    if (!user) {
      console.log('[StudentDashboard] No user found, redirecting to login');
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        await Promise.all([
          fetchProfile(),
          fetchCourses(),
          fetchAttendance(),
          fetchScanHistory(),
          fetchAnnouncements(),
          fetchLeaveRequests(),
          fetchTodayClasses()
        ]);
      } catch (error) {
        console.error('[StudentDashboard] Error loading data:', error);
      }
    };

    loadData();
  }, [user, navigate, fetchProfile, fetchCourses, fetchAttendance, fetchScanHistory, fetchAnnouncements, fetchLeaveRequests, fetchTodayClasses]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-400" />
          <p className="text-lg text-slate-300">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-red-900/50 border border-red-800 rounded-lg p-6 text-center">
            <h2 className="text-xl font-semibold mb-2 text-slate-100">Error Loading Dashboard</h2>
            <p className="text-red-300 mb-4">{error}</p>
            <Button
              variant="outline"
              className="text-red-300 border-red-700 hover:bg-red-900/30 hover:text-red-200 transition-colors"
              onClick={() => {
                // Clear localStorage and redirect to login
                localStorage.clear();
                navigate('/login');
              }}
            >
              Retry
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('[StudentDashboard] No user found, redirecting to login');
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Sparkles className="h-8 w-8 text-white drop-shadow-lg animate-bounce mr-3" aria-label="AttendEase Logo" />
                <h1 className="text-3xl font-bold text-slate-100">
                  Welcome back, {user?.name || 'Student'}!
                </h1>
                <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-900/50 text-blue-300 border border-blue-700">
                  {user?.role || 'Student'}
                </span>
              </div>
              <div className="flex items-center gap-4 text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              <p className="text-slate-400">Track your attendance, manage your classes, and stay updated with your academic progress.</p>
            </div>
            <Button
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-2"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </Card>

        {/* Dashboard Content */}
        <div className="grid gap-6">
          {/* QR Scanner Section */}
          <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg overflow-hidden">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 via-purple-900/20 to-blue-900/20 animate-gradient-x" />
              <CardHeader className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-900/50">
                      <QrCode className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold text-slate-100">Quick Attendance</CardTitle>
                      <p className="text-sm text-slate-400 mt-1">Scan your course QR code to mark attendance instantly</p>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span>Present</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span>Absent</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <QRScanner />
                  </div>
                  <div className="hidden md:flex flex-col gap-4">
                    <Card className="bg-white/10 border-white/10 shadow-md p-0">
                      <CardHeader className="pb-2">
                        <h3 className="font-semibold text-slate-100 mb-1 flex items-center gap-2">
                          <QrCode className="h-5 w-5 text-blue-400" />
                          How to mark attendance
                        </h3>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <ol className="space-y-2 text-sm text-slate-300">
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">1</span>
                            <span>Click "Start Scanning" to activate your camera</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">2</span>
                            <span>Point your camera at the QR code displayed in class</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">3</span>
                            <span>Wait for the success message to confirm your attendance</span>
                          </li>
                        </ol>
                      </CardContent>
                    </Card>
                    <Card className="bg-white/10 border-white/10 shadow-md p-0">
                      <CardHeader className="pb-2">
                        <h3 className="font-semibold text-slate-100 mb-1 flex items-center gap-2">
                          <InfoIcon className="h-5 w-5 text-blue-400" />
                          Tips
                        </h3>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <ul className="space-y-2 text-sm text-slate-300">
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400">•</span>
                            <span>Ensure good lighting for better scanning</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400">•</span>
                            <span>Keep the QR code steady in the frame</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400">•</span>
                            <span>Scan only during your scheduled class time</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>
                    <Card className="bg-white/10 border-white/10 shadow-md p-0">
                      <CardHeader className="pb-2">
                        <h3 className="font-semibold text-slate-100 mb-1 flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-blue-400" />
                          Legend
                        </h3>
                      </CardHeader>
                      <CardContent className="pt-0 flex gap-4 items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-500" />
                          <span className="text-slate-200 text-sm">Present</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-500" />
                          <span className="text-slate-200 text-sm">Absent</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* Main Dashboard Content */}
          <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-slate-100">Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="dashboard" className="w-full">
                <div className="flex justify-between items-center mb-4">
                  <TabsList className="bg-white/10 p-2 rounded-xl border border-white/10">
                    <TabsTrigger value="courses" className="tab-trigger">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Courses
                    </TabsTrigger>
                    <TabsTrigger value="attendance" className="tab-trigger">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Attendance
                    </TabsTrigger>
                    <TabsTrigger value="announcements" className="tab-trigger">
                      <Bell className="h-4 w-4 mr-2" />
                      Announcements
                    </TabsTrigger>
                    <TabsTrigger value="leave-requests" className="tab-trigger">
                      <CalendarX className="h-4 w-4 mr-2" />
                      Leave Requests
                    </TabsTrigger>
                    {/* Settings button only after Leave Requests */}
                    <SettingsModal>
                      <Button
                        variant="ghost"
                        className="text-slate-400 hover:text-blue-300 hover:bg-blue-900/30 px-4 py-2 rounded-lg transition-colors ml-2"
                      >
                        <User className="h-4 w-4 mr-2" />
                        Settings
                      </Button>
                    </SettingsModal>
                  </TabsList>
                  <Button
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-2"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>

                <TabsContent value="courses">
                  <CoursesTab />
                </TabsContent>
                <TabsContent value="attendance">
                  <AttendanceTab />
                </TabsContent>

                <TabsContent value="announcements">
                  <AnnouncementsTab />
                </TabsContent>
                <TabsContent value="leave-requests">
                  <LeaveRequestsTab />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;