import { useState, useEffect, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { CardContent } from "@/components/ui/card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  QrCode, 
  Plus, 
  LogOut, 
  Copy, 
  Download, 
  Filter, 
  Trash2, 
  Edit, 
  CheckSquare, 
  Users, 
  Search, 
  Mail, 
  Bell, 
  CalendarX, 
  Calendar, 
  Sparkles, 
  BarChart3, 
  Clock,
  Loader2,
  InfoIcon,
  UserCheck,
  UserX
} from "lucide-react";
import QRCodeCanvas from "qrcode.react";
import { format } from 'date-fns';
import { facultyService } from '../services/api';
import { useFaculty } from '../contexts/FacultyContext';
import ClassesTab from '../components/faculty/ClassesTab';
import AttendanceTab from '../components/faculty/AttendanceTab';
import AnnouncementsTab from '../components/faculty/AnnouncementsTab';
import LeaveRequestsTab from '../components/faculty/LeaveRequestsTab';
import StudentAttendanceTab from '../components/faculty/StudentAttendanceTab';
import ClassHistoryTab from '../components/faculty/ClassHistoryTab';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("attendance");
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [duration, setDuration] = useState(15);
  const [copied, setCopied] = useState(false);
  const [sessionTime, setSessionTime] = useState('09:00');
  const [sessionDate, setSessionDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [sessionRoom, setSessionRoom] = useState('');
  const [qrSessionId, setQrSessionId] = useState('');
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState('');
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', code: '', department: '', semester: '' });
  const [addCourseLoading, setAddCourseLoading] = useState(false);
  const [addCourseError, setAddCourseError] = useState('');
  const [addCourseSuccess, setAddCourseSuccess] = useState('');
  const [subjectsByYear, setSubjectsByYear] = useState({ FE: [], SE: [], TE: [], BE: [] });
  const [selectedYear, setSelectedYear] = useState('FE');
  const yearOptions = [
    { label: 'First Year (FE)', value: 'FE' },
    { label: 'Second Year (SE)', value: 'SE' },
    { label: 'Third Year (TE)', value: 'TE' },
    { label: 'Final Year (BE)', value: 'BE' },
  ];
  const { classes, classesLoading, fetchClasses } = useFaculty();
  const qrValue = selectedClass ? `${selectedClass.name}|${sessionDate}|${sessionTime}|${sessionRoom}|${duration}` : '';
  const { enrollmentRequests, enrollmentRequestsLoading, fetchEnrollmentRequests, approveEnrollmentRequest, rejectEnrollmentRequest } = useFaculty();
  const yearToSemester = { FE: 1, SE: 3, TE: 5, BE: 7 };
  const filteredClasses = classes.filter(
    (cls) => cls.semester === yearToSemester[selectedYear]
  );

  useEffect(() => {
    if (selectedClass) {
      setSessionTime(selectedClass.time ? selectedClass.time.split(' ')[0] : '09:00');
      setSessionRoom(selectedClass.room || '');
    }
  }, [selectedClass]);

  useEffect(() => { setQrSessionId(''); }, [selectedYear, selectedClass, sessionDate, sessionTime, sessionRoom, duration]);

  useEffect(() => {
    const fetchCurriculum = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/curriculum`);
        const data = await response.json();
        if (data.success && data.data) {
          const formatted = { FE: [], SE: [], TE: [], BE: [] };
          Object.values(data.data).forEach(branch => {
            Object.entries(branch).forEach(([year, details]) => {
              if (formatted[year]) {
                details.subjects.forEach(sub => {
                  formatted[year].push({ id: sub.code, name: `${sub.code} ${sub.name}` });
                });
              }
            });
          });
          setSubjectsByYear(formatted);
        }
      } catch (err) {
        console.error('Failed to fetch curriculum:', err);
      }
    };
    fetchCurriculum();
  }, []);

  useEffect(() => {
    fetchEnrollmentRequests();
  }, [fetchEnrollmentRequests]);

  const handleLogout = () => {
    logout();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(qrValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleDownload = () => {
    const canvas = document.getElementById('qr-canvas');
    if (canvas && canvas instanceof HTMLCanvasElement) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedClass?.name || 'qr-code'}.png`;
      a.click();
    }
  };

  const handleGenerateQR = async () => {
    setQrLoading(true);
    setQrError('');
    try {
      if (!selectedClass?.id || !duration) {
        setQrError('Please select a class and duration.');
        setQrLoading(false);
        return;
      }
      const sessionData = {
        classId: selectedClass.id,
        duration,
      };
      const res = await facultyService.createQRSession(sessionData);
      setQrSessionId(res.sessionId);
      console.log('[FacultyDashboard] QR Session created:', res);
    } catch (err) {
      console.error('[FacultyDashboard] Error creating QR session:', err);
      setQrError(err.message || 'Failed to generate QR session');
    } finally {
      setQrLoading(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setAddCourseLoading(true);
    setAddCourseError('');
    setAddCourseSuccess('');
    try {
      await facultyService.createClass(newCourse);
      setAddCourseSuccess('Course added successfully!');
      setNewCourse({ name: '', code: '', department: '', semester: '' });
      fetchClasses();
    } catch (err) {
      setAddCourseError(err.message || 'Failed to add course');
    } finally {
      setAddCourseLoading(false);
    }
  };

  // Get existing course codes for this faculty
  const existingCodes = classes ? classes.map(cls => cls.code) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 lg:p-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Sparkles className="h-8 w-8 text-white drop-shadow-lg animate-bounce" aria-label="AttendEase Logo" />
                <h1 className="text-2xl lg:text-3xl font-bold text-slate-100">
                  Welcome back, {user?.name || 'Faculty'}!
                </h1>
                <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-900/50 text-blue-300 border border-blue-700">
                  {user?.role || 'Faculty'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              <p className="text-slate-400 text-sm lg:text-base">Manage your classes, track attendance, and stay updated with your faculty activities.</p>
            </div>
            <Button
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition-all flex items-center gap-2 self-start lg:self-auto"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </Card>
        {/* Dashboard Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* QR Generator Section - Takes up 2 columns on xl screens */}
          <div className="xl:col-span-2">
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
                        <CardTitle className="text-xl lg:text-2xl font-bold text-slate-100">QR Code Generator</CardTitle>
                        <p className="text-sm text-slate-400 mt-1">Generate QR codes for your classes to enable quick attendance marking</p>
                      </div>
                    </div>
                    <div className="hidden lg:flex items-center gap-4 text-sm text-slate-400">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span>Active</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        <span>Ready</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative">
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <button
                        className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                        onClick={() => setShowQRGenerator(true)}
                      >
                        <QrCode className="w-5 h-5" />
                        Generate QR Code
                      </button>
                      {showQRGenerator && (
                        <div className="space-y-4">
                          {/* Year Selector */}
                          <div className="space-y-2">
                            <label className="text-slate-200 font-semibold">Select Year</label>
                            <div className="flex gap-2 flex-wrap">
                              {yearOptions.map((year) => (
                                <button
                                  key={year.value}
                                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                                    ${selectedYear === year.value
                                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg'
                                      : 'bg-white/10 text-slate-200 hover:bg-blue-900/20'}
                                  `}
                                  onClick={() => {
                                    setSelectedYear(year.value);
                                    setSelectedClass(null);
                                  }}
                                >
                                  {year.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          {/* Class Selector */}
                          <div className="space-y-2">
                            <label className="text-slate-200 font-semibold">Select Subject</label>
                            <div className="grid gap-2 md:grid-cols-2">
                              {classesLoading ? (
                                <div className="text-slate-200 col-span-2">Loading classes...</div>
                              ) : filteredClasses.length === 0 ? (
                                <div className="text-slate-200 col-span-2">No classes available for this year.</div>
                              ) : (
                                filteredClasses.map((cls) => (
                                  <button
                                    key={cls.id}
                                    className={`p-3 rounded-lg flex flex-col items-start border transition-all duration-200
                                      ${selectedClass?.id === cls.id
                                        ? 'border-blue-400 bg-gradient-to-r from-purple-500/40 to-blue-500/40 shadow-lg'
                                        : 'border-white/10 bg-white/5 hover:border-blue-400/50 hover:bg-blue-900/10'}
                                    `}
                                    onClick={() => setSelectedClass(cls)}
                                  >
                                    <div className="flex items-center gap-2 mb-1">
                                      <Calendar className="text-blue-300 h-4 w-4" />
                                      <span className="font-semibold text-slate-100 text-sm">{cls.name}</span>
                                    </div>
                                    <div className="text-xs text-slate-300">{cls.time || ''}</div>
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                          {/* Time/Date Inputs */}
                          {selectedClass && (
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col">
                                <label className="text-slate-200 font-semibold mb-1 text-sm">Date</label>
                                <input
                                  type="date"
                                  className="bg-white/10 text-slate-100 rounded-lg px-3 py-2 border border-white/10 focus:border-blue-400 outline-none text-sm"
                                  value={sessionDate}
                                  onChange={e => setSessionDate(e.target.value)}
                                />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-slate-200 font-semibold mb-1 text-sm">Time</label>
                                <input
                                  type="time"
                                  className="bg-white/10 text-slate-100 rounded-lg px-3 py-2 border border-white/10 focus:border-blue-400 outline-none text-sm"
                                  value={sessionTime}
                                  onChange={e => setSessionTime(e.target.value)}
                                />
                              </div>
                            </div>
                          )}
                          {/* Duration Selector */}
                          <div className="space-y-2">
                            <label className="text-slate-200 font-semibold text-sm">Duration</label>
                            <div className="flex gap-2 flex-wrap">
                              {[5, 10, 15, 30].map((mins) => (
                                <button
                                  key={mins}
                                  className={`px-3 py-2 rounded-lg flex items-center gap-1 text-sm font-medium transition-all duration-200
                                    ${duration === mins
                                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg'
                                      : 'bg-white/10 text-slate-200 hover:bg-blue-900/20'}
                                  `}
                                  onClick={() => setDuration(mins)}
                                >
                                  <Clock className="h-4 w-4" />
                                  {mins}m
                                </button>
                              ))}
                            </div>
                          </div>
                          {/* Generate QR button */}
                          {selectedClass && (
                            <div className="flex flex-col items-center gap-2">
                              <button
                                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200"
                                onClick={handleGenerateQR}
                                disabled={qrLoading}
                              >
                                {qrLoading ? 'Generating...' : 'Generate QR'}
                              </button>
                              {qrError && <div className="text-red-400 text-sm">{qrError}</div>}
                            </div>
                          )}
                        </div>
                      )}
  
                      {/* QR Code Display: only show if qrSessionId is set */}
                      {qrSessionId && (
                        <div className="flex flex-col items-center justify-center mt-4">
                          <div className="relative w-48 h-48 flex items-center justify-center mb-4">
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-500 via-blue-500 to-pink-500 blur-xl opacity-40 animate-pulse" />
                            <div className="bg-white p-3 rounded-2xl shadow-xl border-2 border-blue-400/30">
                              <QRCodeCanvas
                                id="qr-canvas"
                                value={qrSessionId}
                                size={180}
                                bgColor="#ffffff"
                                fgColor="#1a1a2e"
                                level="M"
                                includeMargin={true}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <button
                              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white p-2 rounded-lg shadow-md flex items-center gap-1 text-sm font-semibold transition-all"
                              onClick={() => {
                                navigator.clipboard.writeText(qrSessionId);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 1200);
                              }}
                              title="Copy session ID"
                            >
                              <Copy className="h-4 w-4" />
                              {copied ? 'Copied!' : 'Copy'}
                            </button>
                            <button
                              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white p-2 rounded-lg shadow-md flex items-center gap-1 text-sm font-semibold transition-all"
                              onClick={handleDownload}
                              title="Download QR code as image"
                            >
                              <Download className="h-4 w-4" />
                              Download
                            </button>
                          </div>
                          <div className="mt-3 text-center space-y-1">
                            <div className="font-semibold text-slate-100 text-sm">
                              {selectedClass?.name}
                            </div>
                            <div className="text-slate-300 text-xs">{sessionDate} | {sessionTime}</div>
                            <div className="text-slate-400 text-xs">Valid for {duration} minutes</div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="hidden lg:flex flex-col gap-4">
                      <Card className="bg-white/10 border-white/10 shadow-md p-0">
                        <CardHeader className="pb-2">
                          <h3 className="font-semibold text-slate-100 mb-1 flex items-center gap-2">
                            <QrCode className="h-5 w-5 text-blue-400" />
                            How to generate QR code
                          </h3>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <ol className="space-y-2 text-sm text-slate-300">
                            <li className="flex items-start gap-2">
                              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">1</span>
                              <span>Click "Generate QR Code" to start</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">2</span>
                              <span>Select your year and subject</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">3</span>
                              <span>Display the generated QR code to your students</span>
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
                              <span>Project the QR code clearly for all students to scan</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-blue-400">•</span>
                              <span>Set an appropriate duration for the QR code validity</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-blue-400">•</span>
                              <span>Regenerate a new QR code for each class session</span>
                            </li>
                          </ul>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          </div>

          {/* Quick Stats Sidebar */}
          <div className="xl:col-span-1">
            <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-100">Today's Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-900/20 rounded-lg border border-green-500/20">
                    <div className="text-2xl font-bold text-green-400">{classes?.length || 0}</div>
                    <div className="text-xs text-green-300">Total Classes</div>
                  </div>
                  <div className="text-center p-3 bg-blue-900/20 rounded-lg border border-blue-500/20">
                    <div className="text-2xl font-bold text-blue-400">{filteredClasses?.length || 0}</div>
                    <div className="text-xs text-blue-300">Active Classes</div>
                  </div>
                </div>
                <div className="text-center p-3 bg-green-900/20 rounded-lg border border-green-500/20">
                  <div className="text-2xl font-bold text-green-400">{enrollmentRequests?.length || 0}</div>
                  <div className="text-xs text-green-300">Enrollment Requests</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
  
  
        {/* Main Dashboard Content */}
        <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg mt-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-slate-100">Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="attendance" className="w-full">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-6 gap-4">
                <TabsList className="bg-white/10 p-2 rounded-xl border border-white/10 w-full lg:w-auto">
                  <TabsTrigger value="attendance" className="tab-trigger">
                    <CheckSquare className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Attendance</span>
                  </TabsTrigger>
                  <TabsTrigger value="student-attendance" className="tab-trigger">
                    <Users className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Student Records</span>
                  </TabsTrigger>
                  <TabsTrigger value="class-history" className="tab-trigger">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Class History</span>
                  </TabsTrigger>
                  <TabsTrigger value="announcements" className="tab-trigger">
                    <Bell className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Announcements</span>
                  </TabsTrigger>
                  <TabsTrigger value="leave-requests" className="tab-trigger">
                    <CalendarX className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Leave Requests</span>
                  </TabsTrigger>
                  <TabsTrigger value="enrollment-requests" className="tab-trigger">
                    <UserCheck className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Enrollment</span>
                  </TabsTrigger>
                  <TabsTrigger value="add-course" className="tab-trigger">
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Add Course</span>
                  </TabsTrigger>
                </TabsList>
              </div>
  
              <TabsContent value="attendance">
                <AttendanceTab />
              </TabsContent>
              <TabsContent value="student-attendance">
                <StudentAttendanceTab />
              </TabsContent>
              <TabsContent value="class-history">
                <ClassHistoryTab />
              </TabsContent>
              <TabsContent value="announcements">
                <AnnouncementsTab />
              </TabsContent>
              <TabsContent value="leave-requests">
                <LeaveRequestsTab />
              </TabsContent>

              <TabsContent value="enrollment-requests">
                <Card className="bg-gradient-to-br from-green-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
                  <CardHeader className="border-b border-white/10">
                    <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                      <UserCheck className="h-6 w-6 text-green-400" />
                      Enrollment Requests
                    </CardTitle>
                    <p className="text-green-200 text-sm mt-2">
                      Review and manage student enrollment requests for your courses
                    </p>
                  </CardHeader>
                  <CardContent className="p-6">
                    {enrollmentRequestsLoading ? (
                      <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <Card key={i} className="p-4 bg-gradient-to-br from-green-700/20 to-blue-700/20 backdrop-blur-sm border-white/10 shadow-lg">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-3">
                                  <Skeleton className="w-10 h-10 rounded-full" />
                                  <div className="space-y-2">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-3 w-64" />
                                  </div>
                                </div>
                                <Skeleton className="h-3 w-72 ml-13" />
                              </div>
                              <div className="flex gap-2">
                                <Skeleton className="h-9 w-24 rounded-lg" />
                                <Skeleton className="h-9 w-24 rounded-lg" />
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : enrollmentRequests.length === 0 ? (
                      <Card className="p-8 bg-gradient-to-br from-green-800/20 to-blue-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                        <div className="text-center">
                          <UserCheck className="h-12 w-12 text-green-400 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold text-white mb-2">No Pending Requests</h3>
                          <p className="text-green-200">
                            There are no pending enrollment requests at the moment.
                          </p>
                        </div>
                      </Card>
                    ) : (
                      <div className="space-y-4">
                        {enrollmentRequests.map((request) => (
                          <Card key={request.id} className="p-4 bg-gradient-to-br from-green-700/30 to-blue-700/30 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                                    <Users className="h-5 w-5 text-green-400" />
                                  </div>
                                  <div>
                                    <h3 className="text-lg font-semibold text-white">{request.student.name}</h3>
                                    <p className="text-green-200 text-sm">{request.student.email}</p>
                                  </div>
                                </div>
                                <div className="ml-13">
                                  <p className="text-green-300 text-sm">
                                    <span className="font-medium">Course:</span> {request.class?.name || request.course?.name || 'Unknown Course'}
                                  </p>
                                  <p className="text-green-200 text-xs">
                                    Requested on {new Date(request.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => approveEnrollmentRequest(request.id)}
                                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 flex items-center gap-2"
                                >
                                  <UserCheck className="h-4 w-4" />
                                  Approve
                                </Button>
                                <Button
                                  onClick={() => rejectEnrollmentRequest(request.id)}
                                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 flex items-center gap-2"
                                >
                                  <UserX className="h-4 w-4" />
                                  Reject
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="add-course">
                <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
                  <CardHeader className="border-b border-white/10">
                    <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                      <Plus className="h-6 w-6 text-purple-400" />
                      Add New Course
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-6">
                      {/* Display all subjects grouped by year with Add button */}
                      {Object.entries(subjectsByYear).map(([year, subjects]) => (
                        <div key={year} className="space-y-4">
                          <h2 className="text-lg font-semibold text-white">{year} Subjects</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {subjects.length === 0 ? (
                              <span className="text-purple-300">No subjects for this year</span>
                            ) : (
                              subjects.map(subject => (
                                <div key={subject.id} className="flex items-center justify-between bg-white/10 p-4 rounded-lg border border-white/10">
                                  <span className="text-white text-sm">{subject.name}</span>
                                  <button
                                    onClick={async () => {
                                      setAddCourseLoading(true);
                                      setAddCourseError('');
                                      setAddCourseSuccess('');
                                      try {
                                        await facultyService.createClass({
                                          name: subject.name,
                                          code: subject.name.split(' ')[0],
                                          semester: yearToSemester[year],
                                        });
                                        setAddCourseSuccess('Course added successfully!');
                                        fetchClasses();
                                      } catch (err) {
                                        if (err.message && err.message.includes('Unique constraint failed')) {
                                          setAddCourseError('This course has already been added.');
                                        } else {
                                          setAddCourseError(err.message || 'Failed to add course');
                                        }
                                      } finally {
                                        setAddCourseLoading(false);
                                      }
                                    }}
                                    disabled={addCourseLoading || existingCodes.includes(subject.name.split(' ')[0])}
                                    className={`px-4 py-2 rounded-lg font-semibold text-white shadow-md transition-all text-sm
                                      ${existingCodes.includes(subject.name.split(' ')[0])
                                        ? 'bg-gradient-to-r from-green-500 to-blue-500 cursor-default'
                                        : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'
                                      }`}
                                  >
                                    {existingCodes.includes(subject.name.split(' ')[0]) ? 'Added' : 'Add'}
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                      {addCourseError && <div className="text-red-400 mt-2">{addCourseError}</div>}
                      {addCourseSuccess && <div className="text-green-400 mt-2">{addCourseSuccess}</div>}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FacultyDashboard;
