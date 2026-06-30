import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Users, BookOpen, UserCheck, LogOut, Sparkles, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import API_CONFIG from '@/config/api.config';
import { Skeleton } from '@/components/ui/skeleton';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalStudents: 0, totalFaculty: 0, totalClasses: 0, activeClasses: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_CONFIG.BASE_URL}/admin/stats`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-ae-bg-base text-ae-text-primary p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header skeleton */}
          <div className="flex justify-between items-center">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-6 w-20 rounded-full ml-2" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-80" />
            </div>
            <Skeleton className="h-10 w-28 rounded-lg" />
          </div>

          {/* Analytics skeleton cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <Skeleton className="h-7 w-14" />
                  </div>
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48 mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Feature navigation list
  const features = [
    {
      title: 'User Management',
      description: 'Manage users, roles, passwords, import/export, and search/filter.',
      onClick: () => navigate('/admin/users'),
      icon: Users
    },
    {
      title: 'Class & Course Management',
      description: 'Create, edit, and delete courses/classes. Assign faculty and manage schedules.',
      onClick: () => navigate('/admin/class-course-management'),
      icon: BookOpen
    },
    {
      title: 'Attendance Oversight',
      description: 'View, report, export, and override attendance records.',
      onClick: () => navigate('/admin/attendance'),
      icon: Settings
    },
    {
      title: 'Leave & Enrollment Requests',
      description: 'Manage leave and enrollment requests for students and faculty.',
      onClick: () => navigate('/admin/requests'),
      icon: LogOut
    },
    {
      title: 'Announcements & Notifications',
      description: 'Send/view announcements and manage notification templates.',
      onClick: () => navigate('/admin/announcements'),
      icon: Sparkles
    },
    {
      title: 'System Settings & Security',
      description: 'Manage roles, permissions, authentication, backups, and logs.',
      onClick: () => navigate('/admin/settings'),
      icon: Settings
    },
    {
      title: 'Analytics & Reports',
      description: 'View metrics, generate/download reports, and see visual analytics.',
      onClick: () => navigate('/admin/analytics'),
      icon: BookOpen
    },
    {
      title: 'Support & Feedback',
      description: 'Respond to support tickets and view contact info.',
      onClick: () => navigate('/admin/support'),
      icon: Users
    }
  ];

  return (
    <div className="min-h-screen bg-ae-bg-base text-ae-text-primary p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-white drop-shadow-lg animate-bounce mr-3" aria-label="AttendEase Logo" />
              <h1 className="text-3xl font-bold text-slate-100">
                Welcome back, {user?.name || 'Admin'}!
              </h1>
              <span className="px-3 py-1 text-sm font-medium rounded-full bg-pink-900/50 text-pink-200 border border-pink-700">
                {user?.role || 'Admin'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <p className="text-slate-400">Administer all core features from the dashboard.</p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-2"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Analytics Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="card">
              <CardHeader>
                <div className="flex items-center justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                  <Users className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-white">
                  {stats.totalStudents}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-white/70">
                Total Students
                </CardDescription>
                <p className="text-sm text-white/50 mt-1">
                Registered students in the system
                </p>
              </CardContent>
            </Card>
          <Card className="card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600">
                  <UserCheck className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {stats.totalFaculty}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-white/70">
                Total Faculty
              </CardDescription>
              <p className="text-sm text-white/50 mt-1">
                Active faculty members
              </p>
            </CardContent>
          </Card>
          <Card className="card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {stats.totalClasses}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-white/70">
                Total Classes
              </CardDescription>
              <p className="text-sm text-white/50 mt-1">
                Classes registered in the system
              </p>
            </CardContent>
          </Card>
          <Card className="card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                  <Settings className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {stats.activeClasses}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-white/70">
                Active Classes
              </CardDescription>
              <p className="text-sm text-white/50 mt-1">
                Currently active classes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Feature Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {features.map((feature, idx) => (
            <Card key={feature.title} className="card cursor-pointer hover:scale-105 transition-transform duration-200" onClick={feature.onClick}>
              <CardHeader className="flex flex-row items-center gap-4">
                <feature.icon className="h-8 w-8 text-blue-400 drop-shadow-glow animate-pulse" />
                <div>
                  <CardTitle className="text-xl text-white">{feature.title}</CardTitle>
                  <CardDescription className="text-white/70">{feature.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          ))}
            </div>
      </div>
    </div>
  );
};

export default AdminDashboard;