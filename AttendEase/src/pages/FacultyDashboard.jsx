import { useState, useEffect, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { CardContent } from "@/components/ui/card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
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
  Loader2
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

const subjectsByYear = {
  FE: [
    { id: 1, name: '310101 Engineering Mathematics I' },
    { id: 2, name: '310102 Engineering Physics I' },
    { id: 3, name: '310103 Engineering Chemistry'},
    { id: 4, name: '310104 Basic Electrical Engineering'},
    { id: 5, name: '310105 Engineering Mechanics'},
    { id: 6, name: '310106 Computer Programming'},
    { id: 7, name: '310107 Environmental Studies / Audit Course'},
    { id: 8, name: '310108 Engineering Graphics'},
  ],
  SE: [],
  TE: [],
  BE: [],
};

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
        {/* Header Card */}
        <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Sparkles className="h-8 w-8 text-white drop-shadow-lg animate-bounce mr-3" aria-label="AttendEase Logo" />
                <h1 className="text-3xl font-bold text-slate-100">
                  Welcome back, {user?.name || 'Faculty'}!
                </h1>
                <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-900/50 text-purple-200 border border-purple-700">
                  {user?.role || 'Faculty'}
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
              <p className="text-slate-400">Manage your classes, attendance, analytics, and stay updated with your faculty activities.</p>
            </div>
            <button
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-2"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </button>
          </div>
        </Card>
        {/* QR Code Generator Card (redesigned) */}
        <Card className="glass-card bg-white/10 backdrop-blur-lg border border-blue-400/20 shadow-2xl rounded-3xl overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-purple-900/30 to-pink-900/30 animate-gradient-x" />
            <CardHeader className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center w-16 h-16 mr-4">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-blue-500 to-pink-500 blur-xl opacity-60 animate-pulse" />
                  <QrCode className="w-12 h-12 text-blue-300 drop-shadow-lg animate-bounce" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-extrabold text-slate-100 tracking-tight">Generate Attendance QR Code</CardTitle>
                  <p className="text-base text-slate-300 mt-1">Create a QR code for your class to enable quick, secure attendance marking</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="grid md:grid-cols-2 gap-12 items-start">
                {/* Left: Action Area */}
                <div className="space-y-8 flex flex-col items-center justify-center">
                  {/* Stepper/Progress Visual */}
                  <div className="flex items-center gap-4 mb-2">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold border-4 border-blue-300">1</div>
                      <span className="text-xs text-blue-200 mt-1">Open</span>
                    </div>
                    <div className="h-1 w-8 bg-blue-400 rounded-full" />
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold border-4 border-purple-300">2</div>
                      <span className="text-xs text-purple-200 mt-1">Select</span>
                    </div>
                    <div className="h-1 w-8 bg-purple-400 rounded-full" />
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold border-4 border-pink-300">3</div>
                      <span className="text-xs text-pink-200 mt-1">Display</span>
                    </div>
                  </div>
                  <button
                    className="w-full max-w-xs bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-8 py-4 rounded-xl shadow-xl text-lg transition-all duration-200"
                    onClick={() => setShowQRGenerator(true)}
                  >
                    <QrCode className="w-6 h-6 mr-3" />
                    Open QR Code Generator
                  </button>
                  {showQRGenerator && (
                    <div className="w-full mt-6">
                      {/* QR Generator UI Inline */}
                      {/* Year Selector */}
                      <div className="space-y-2 mb-6">
                        <label className="text-blue-200 font-semibold">Select Year</label>
                        <div className="flex gap-4 flex-wrap">
                          {yearOptions.map((year) => (
                            <button
                              key={year.value}
                              className={`px-5 py-3 rounded-xl flex items-center gap-2 text-base font-medium transition-all duration-200
                                ${selectedYear === year.value
                                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg scale-105'
                                  : 'bg-white/10 text-blue-200 hover:bg-blue-900/20'}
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
                      <div className="space-y-2 mb-6">
                        <label className="text-blue-200 font-semibold">Select Subject</label>
                        <div className="grid gap-4 md:grid-cols-3">
                          {classesLoading ? (
                            <div className="text-blue-200 col-span-3">Loading classes...</div>
                          ) : filteredClasses.length === 0 ? (
                            <div className="text-blue-200 col-span-3">No classes available for this year.</div>
                          ) : (
                            filteredClasses.map((cls) => (
                              <button
                                key={cls.id}
                                className={`p-4 rounded-2xl flex flex-col items-start border-2 transition-all duration-200 shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400/50
                                  ${selectedClass?.id === cls.id
                                    ? 'border-blue-400 bg-gradient-to-r from-purple-500/40 to-blue-500/40 scale-105 shadow-xl'
                                    : 'border-white/10 bg-white/5 hover:border-blue-400/50 hover:bg-blue-900/10'}
                                `}
                                onClick={() => setSelectedClass(cls)}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <Calendar className="text-blue-300" />
                                  <span className="font-semibold text-slate-100">{cls.name}</span>
                                </div>
                                <div className="text-xs text-blue-200">{cls.time || ''}</div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                      {/* Time/Date/Room Inputs */}
                      {selectedClass && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <div className="flex flex-col">
                            <label className="text-blue-200 font-semibold mb-1">Date</label>
                            <input
                              type="date"
                              className="bg-white/10 text-blue-100 rounded-xl px-4 py-2 border border-white/10 focus:border-blue-400 outline-none"
                              value={sessionDate}
                              onChange={e => setSessionDate(e.target.value)}
                            />
                          </div>
                          <div className="flex flex-col">
                            <label className="text-blue-200 font-semibold mb-1">Time</label>
                            <input
                              type="time"
                              className="bg-white/10 text-blue-100 rounded-xl px-4 py-2 border border-white/10 focus:border-blue-400 outline-none"
                              value={sessionTime}
                              onChange={e => setSessionTime(e.target.value)}
                            />
                          </div>
                        </div>
                      )}
                      {/* Duration Selector */}
                      <div className="space-y-2 mb-6">
                        <label className="text-blue-200 font-semibold">QR Code Duration</label>
                        <div className="flex gap-4 flex-wrap">
                          {[5, 10, 15, 30].map((mins) => (
                            <button
                              key={mins}
                              className={`px-5 py-3 rounded-xl flex items-center gap-2 text-base font-medium transition-all duration-200
                                ${duration === mins
                                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg scale-105'
                                  : 'bg-white/10 text-blue-200 hover:bg-blue-900/20'}
                              `}
                              onClick={() => setDuration(mins)}
                            >
                              <Clock className="h-5 w-5" />
                              {mins} mins
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Add Generate QR button below all inputs, only enabled if all fields are filled */}
                      {selectedClass && (
  <div className="flex flex-col items-center gap-2 mb-6">
    <button
      className="w-full max-w-xs bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-8 py-4 rounded-xl shadow-xl text-lg transition-all duration-200"
      onClick={handleGenerateQR}
      disabled={qrLoading}
    >
      {qrLoading ? 'Generating...' : 'Generate QR'}
    </button>
    {qrError && <div className="text-red-400 text-sm mt-1">{qrError}</div>}
  </div>
)}
  
                        {/* QR Code Display: only show if qrSessionId is set */}
                        {qrSessionId && (
                          <div className="flex flex-col items-center justify-center mt-6">
                            <div className="relative w-64 h-64 flex items-center justify-center mb-4">
                              <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-purple-500 via-blue-500 to-pink-500 blur-2xl opacity-40 animate-pulse" />
                              <div className="bg-white p-4 rounded-3xl shadow-2xl border-4 border-blue-400/30 animate-fade-in">
                                <QRCodeCanvas
                                  id="qr-canvas"
                                  value={qrSessionId}
                                  size={220}
                                  bgColor="#ffffff"
                                  fgColor="#1a1a2e"
                                  level="M"
                                  includeMargin={true}
                                />
                              </div>
                            </div>
                            <div className="flex gap-4 mt-2">
                              <button
                                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white p-3 rounded-xl shadow-md flex items-center gap-2 text-base font-semibold transition-all"
                                onClick={() => {
                                  navigator.clipboard.writeText(qrSessionId);
                                  setCopied(true);
                                  setTimeout(() => setCopied(false), 1200);
                                }}
                                title="Copy session ID"
                              >
                                <Copy className="h-5 w-5" />
                                {copied ? 'Copied!' : 'Copy ID'}
                              </button>
                              <button
                                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white p-3 rounded-xl shadow-md flex items-center gap-2 text-base font-semibold transition-all"
                                onClick={handleDownload}
                                title="Download QR code as image"
                              >
                                <Download className="h-5 w-5" />
                                Download
                              </button>
                            </div>
                            <div className="mt-4 text-center space-y-1">
                              <div className="font-semibold text-slate-100 text-lg">
                                {selectedClass?.name}{selectedClass?.course?.name ? ` (${selectedClass.course.name})` : ''}
                              </div>
                              <div className="text-blue-200 text-sm">{sessionDate} | {sessionTime}{sessionRoom ? ` | ${sessionRoom}` : ''}</div>
                              <div className="text-blue-300 text-sm">Valid for {duration} minutes</div>
                              <div className="text-blue-300 text-xs bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-400/30 mt-3">
                                <span className="text-blue-200">Session ID: </span>
                                <span className="font-mono text-blue-100 bg-blue-800/40 px-2 py-1 rounded text-sm">
                                  {qrSessionId}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Right: Instructions & Tips */}
                    <div className="space-y-8 flex flex-col items-stretch justify-center">
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700 shadow-inner">
                        <h3 className="font-semibold text-slate-100 mb-3 text-lg">How to generate QR code</h3>
                        <ol className="space-y-2 text-sm text-slate-300">
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-300">1</span>
                            <span>Click "Open QR Code Generator"</span>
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
                      </div>
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700 shadow-inner">
                        <h3 className="font-semibold text-slate-100 mb-3 text-lg">Tips</h3>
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
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
  
          {/* Add Course Section */}
          <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-white">Enrollment Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {enrollmentRequestsLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : enrollmentRequests.length === 0 ? (
                <div className="text-purple-200">No pending enrollment requests.</div>
              ) : (
                <div className="space-y-4">
                  {enrollmentRequests.map((req) => (
                    <div key={req.id} className="flex flex-col md:flex-row md:items-center md:justify-between bg-white/5 rounded-lg p-4 border border-white/10">
                      <div className="flex-1 space-y-1">
                        <div className="text-white font-semibold">{req.student.name} ({req.student.email})</div>
                        <div className="text-purple-200 text-sm">
                          {req.class?.name ? `${req.class.name}${req.course?.name ? ` (${req.course.name})` : ''}` : `Course: ${req.course?.name}`}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2 md:mt-0">
                        <button
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold"
                          onClick={() => approveEnrollmentRequest(req.id)}
                        >
                          Approve
                        </button>
                        <button
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
                          onClick={() => rejectEnrollmentRequest(req.id)}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
  
          {/* Main Dashboard Content */}
          <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-slate-100">Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="attendance"> <CheckSquare className="w-4 h-4 mr-2" />Attendance</TabsTrigger>
                  <TabsTrigger value="student-attendance"> <Users className="w-4 h-4 mr-2" />Student Records</TabsTrigger>
                  <TabsTrigger value="class-history"> <BarChart3 className="w-4 h-4 mr-2" />Class History</TabsTrigger>
                  <TabsTrigger value="announcements"> <Bell className="w-4 h-4 mr-2" />Announcements</TabsTrigger>
                  <TabsTrigger value="leave-requests"> <CalendarX className="w-4 h-4 mr-2" />Leave Requests</TabsTrigger>
                  <TabsTrigger value="add-course">Add New Course</TabsTrigger>
                </TabsList>
  
                <TabsContent value="attendance">
                  <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto my-8" />}>
                    <AttendanceTab />
                  </Suspense>
                </TabsContent>
  
                <TabsContent value="announcements">
                  <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto my-8" />}>
                    <AnnouncementsTab />
                  </Suspense>
                </TabsContent>
  
                <TabsContent value="student-attendance">
                  <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto my-8" />}>
                    <StudentAttendanceTab />
                  </Suspense>
                </TabsContent>
  
                <TabsContent value="class-history">
                  <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto my-8" />}>
                    <ClassHistoryTab />
                  </Suspense>
                </TabsContent>
  
                <TabsContent value="leave-requests">
                  <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto my-8" />}>
                    <LeaveRequestsTab />
                  </Suspense>
                </TabsContent>
  
                <TabsContent value="add-course">
                  <Card className="bg-white/5 backdrop-blur-lg border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white">Add New Course</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {/* Display all subjects grouped by year with Add button */}
                      {Object.entries(subjectsByYear).map(([year, subjects]) => (
                        <div key={year} className="mb-6">
                          <h2 className="text-xl font-bold text-white mb-2">{year} Subjects</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {subjects.length === 0 ? (
                              <span className="text-purple-300">No subjects for this year</span>
                            ) : (
                              subjects.map(subject => (
                                <div key={subject.id} className="flex items-center justify-between bg-white/10 p-4 rounded-lg">
                                  <span className="text-white">{subject.name}</span>
                                  <div className="ml-4">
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
        className={`min-w-[120px] px-5 py-2 rounded-lg font-semibold text-white shadow-md transition-all
          ${existingCodes.includes(subject.name.split(' ')[0])
            ? 'bg-gradient-to-r from-green-500 to-blue-500 cursor-default'
            : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'
          }`}
      >
        {existingCodes.includes(subject.name.split(' ')[0]) ? 'Added' : 'Add'}
      </button>
    </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                      {addCourseError && <div className="text-red-400 mt-2">{addCourseError}</div>}
                      {addCourseSuccess && <div className="text-green-400 mt-2">{addCourseSuccess}</div>}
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
