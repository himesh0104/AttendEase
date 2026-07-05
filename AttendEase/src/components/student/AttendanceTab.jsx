import { useState, useEffect } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {TrendingUp, TrendingDown, Download, QrCode, Award, Info, Star, Target, Trophy, Filter, Search, BarChart3, XCircle, CheckCircle, Calendar, Clock, Clock as ClockIcon, AlertCircle} from 'lucide-react';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '../ui/select';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { studentService } from '../../services/api';
import { Line, Bar } from 'react-chartjs-2';
import { CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import ChartJS from 'chart.js/auto';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

// Enhanced Animated Progress Ring with Glow
const ProgressRing = ({ percent = 0, size = 80, stroke = 10, color = '#a78bfa', bg = '#2d1e5f', animate = true }) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  
  useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => {
        setAnimatedPercent(percent);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setAnimatedPercent(percent);
    }
  }, [percent, animate]);

  const getStatusColor = (p) => {
    if (p >= 90) return '#10b981';
    if (p >= 75) return '#f59e0b';
    return '#ef4444';
  };

  const statusColor = getStatusColor(percent);
  
  return (
    <div className="relative">
      <svg width={size} height={size} className="drop-shadow-glow">
        <defs>
          <linearGradient id={`gradient-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={statusColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={statusColor} stopOpacity="1" />
          </linearGradient>
          <filter id={`glow-${size}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle 
          cx={size/2} cy={size/2} r={r} 
          fill="none" 
          stroke={bg} 
          strokeWidth={stroke} 
          opacity="0.3"
        />
        <circle
          cx={size/2} cy={size/2} r={r} 
          fill="none"
          stroke={`url(#gradient-${size})`}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c - (c * animatedPercent) / 100}
          strokeLinecap="round"
          filter={`url(#glow-${size})`}
          style={{ 
            transition: 'stroke-dashoffset 1.5s cubic-bezier(.4,2,.6,1)',
            transformOrigin: 'center'
          }}
        />
        <text 
          x="50%" y="54%" 
          textAnchor="middle" 
          className="font-bold text-xl fill-white drop-shadow-lg" 
          dominantBaseline="middle"
        >
          {Math.round(animatedPercent)}%
        </text>
      </svg>
      {percent >= 90 && (
        <div className="absolute -top-1 -right-1">
          <Trophy className="h-4 w-4 text-yellow-400 animate-pulse" />
        </div>
      )}
    </div>
  );
};

// Attendance Trend Chart Component
const AttendanceTrend = ({ data = [] }) => {
  if (!data.length) return null;
  
  const maxValue = Math.max(...data.map(d => d.percentage));
  const minValue = Math.min(...data.map(d => d.percentage));
  
  return (
    <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-white/10 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-5 w-5 text-purple-300" />
        <span className="font-semibold text-white">Attendance Trend</span>
      </div>
      <div className="flex items-end justify-between h-20 gap-1">
        {data.slice(-7).map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-1">
            <div 
              className="w-4 rounded-t-sm bg-gradient-to-t from-purple-500 to-blue-500 transition-all duration-300 hover:scale-110"
              style={{ 
                height: `${((item.percentage - minValue) / (maxValue - minValue)) * 60}px`,
                minHeight: '4px'
              }}
            />
            <span className="text-xs text-purple-200">{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Achievement Badge Component
const AchievementBadge = ({ type, value, icon: Icon }) => {
  const getBadgeConfig = (type) => {
    switch (type) {
      case 'streak':
        return { color: 'from-green-500 to-emerald-500', text: `${value} Day Streak` };
      case 'attendance':
        return { color: 'from-blue-500 to-purple-500', text: `${value}% Attendance` };
      case 'perfect':
        return { color: 'from-yellow-500 to-orange-500', text: 'Perfect Week' };
      default:
        return { color: 'from-purple-500 to-pink-500', text: 'Achievement' };
    }
  };
  
  const config = getBadgeConfig(type);
  
  return (
    <div className={`bg-gradient-to-r ${config.color} p-3 rounded-xl text-white font-semibold text-sm flex items-center gap-2 shadow-lg hover:scale-105 transition-transform`}>
      <Icon className="h-4 w-4" />
      {config.text}
    </div>
  );
};

// Enhanced Course Card
const CourseCard = ({ course, stats, onViewDetails }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const getStatusConfig = (percentage) => {
    if (percentage >= 90) return {
      color: 'from-blue-500/20 to-purple-500/20',
      border: 'border-blue-400/30',
      text: 'text-blue-300',
      badge: 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-200 border-blue-400/30',
      label: 'Excellent',
      progressColor: '#6366f1'
    };
    if (percentage >= 75) return {
      color: 'from-yellow-500/20 to-orange-500/20',
      border: 'border-yellow-400/30',
      text: 'text-yellow-300',
      badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30',
      label: 'Good',
      progressColor: '#facc15'
    };
    return {
      color: 'from-red-500/20 to-pink-500/20',
      border: 'border-red-400/30',
      text: 'text-red-300',
      badge: 'bg-red-500/20 text-red-300 border-red-400/30',
      label: 'Needs Attention',
      progressColor: '#ef4444'
    };
  };

  const status = getStatusConfig(stats.percentage);
  
  return (
    <Card 
      className={`bg-gradient-to-br ${status.color} border ${status.border} rounded-2xl shadow-xl p-6 flex flex-col gap-4 transition-all duration-300 ${
        isHovered ? 'scale-[1.02] shadow-2xl' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/10">
            <QrCode className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {course?.name ? `${course.name}${course?.name ? ` (${course.name})` : ''}` : course.name}
            </h3>
            <p className="text-sm text-purple-200">{course.code}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${status.badge}`}>
          {status.label}
        </span>
      </div>
      
      <div className="flex items-center justify-between">
        <ProgressRing 
          percent={stats.percentage} 
          size={70} 
          stroke={8} 
          animate={true}
          color={status.progressColor}
        />
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2 text-blue-200">
            <CheckCircle className="h-4 w-4" />
            <span>{stats.attended} Present</span>
          </div>
          <div className="flex items-center gap-2 text-red-300">
            <XCircle className="h-4 w-4" />
            <span>{stats.absent} Absent</span>
          </div>
          <div className="flex items-center gap-2 text-purple-200">
            <Info className="h-4 w-4" />
            <span>{stats.total} Total</span>
          </div>
        </div>
      </div>
      
      <div className="mt-2 text-sm">
        {stats.percentage < 75 ? (
          <div className="text-red-300">
            Requires <strong>{stats.neededForSafety}</strong> more present to reach 75%.
          </div>
        ) : (
          <div className="text-green-300">
            Safe to miss <strong>{stats.canMiss}</strong> class(es).
          </div>
        )}
      </div>
      
      {isHovered && (
        <button 
          onClick={() => onViewDetails(course)}
          className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold mt-2"
        >
          View Details
        </button>
      )}
    </Card>
  );
};

const AttendanceTab = () => {
  const { loading, error, courses, attendance, scanHistory, exportScanHistory, getAttendanceStats } = useStudent();
  const [activeView, setActiveView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Handle course details view
  const handleViewCourseDetails = (course) => {
    // You can implement course details modal or navigation here
    console.log('View course details:', course);
    toast.success(`Viewing details for ${course.name}`);
  };

  // Handle export functionality
  const handleExport = async (format) => {
    try {
      await exportScanHistory(format);
      toast.success(`Scan history exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export scan history');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-32 bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-3xl mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-400 bg-gradient-to-br from-red-900/20 to-pink-900/20 border border-red-500/30 rounded-2xl">
        <div className="flex items-center gap-3 mb-2">
          <AlertCircle className="h-6 w-6" />
          <span className="font-semibold">Error loading attendance data</span>
        </div>
        <p className="text-red-300">{error}</p>
      </div>
    );
  }

  const stats = getAttendanceStats();
  const overallPercentage = stats.overall?.percentage ?? 0;
  
  // Calculate present streak
  const presentStreak = (() => {
    let streak = 0;
    const sorted = [...attendance].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    for (const a of sorted) {
      if (a.status === 'PRESENT') streak++;
      else break;
    }
    return streak;
  })();

  // Generate trend data (last 7 days)
  const trendData = (() => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayAttendance = attendance.filter(a => 
        new Date(a.date).toDateString() === date.toDateString()
      );
      const present = dayAttendance.filter(a => a.status === 'PRESENT').length;
      const total = dayAttendance.length;
      last7Days.push({
        date: date.toDateString(),
        percentage: total > 0 ? Math.round((present / total) * 100) : 0
      });
    }
    return last7Days;
  })();

  // Filter scan history
  const filteredScanHistory = scanHistory?.filter(scan => {
    const matchesSearch = scan.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scan.courseCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || scan.status === filterStatus;
    return matchesSearch && matchesStatus;
  }) || [];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl shadow-lg">
              <BarChart3 className="h-7 w-7 text-white" />
            </div>
            Attendance
          </h2>
          <p className="text-purple-300 mt-3 text-lg">
            Track your attendance and view detailed statistics
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{overallPercentage.toFixed(1)}%</div>
            <div className="text-purple-300 text-sm">Overall Attendance</div>
          </div>
        </div>
      </div>
      
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-indigo-900/20"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)]"></div>
      </div>

      <Tabs defaultValue={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="overview" className="tab-trigger">
            <TrendingUp className="h-4 w-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="scan-history" className="tab-trigger">
            <QrCode className="h-4 w-4 mr-2" /> Scan History
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-8">
          {/* Overall Attendance Card */}
          <Card className="bg-gradient-to-br from-purple-900/80 to-blue-900/80 border border-white/10 rounded-3xl shadow-2xl p-8 backdrop-blur-sm">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="flex flex-col items-center gap-4">
                <ProgressRing percent={overallPercentage} size={120} stroke={15} animate={true} />
                {presentStreak > 1 && (
                  <AchievementBadge type="streak" value={presentStreak} icon={Star} />
                )}
                {overallPercentage >= 90 && (
                  <AchievementBadge type="attendance" value={overallPercentage} icon={Trophy} />
                )}
              </div>
              
              <div className="flex-1 space-y-6 w-full">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-purple-300" />
                  <span className="text-3xl font-bold text-white">Overall Attendance</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-green-400" />
                      <span className="font-semibold text-green-300">Present</span>
                    </div>
                    <span className="text-2xl font-bold text-white">{stats.overall?.attended ?? 0}</span>
                  </div>
                  
                  <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="h-5 w-5 text-red-400" />
                      <span className="font-semibold text-red-300">Absent</span>
                    </div>
                    <span className="text-2xl font-bold text-white">{stats.overall?.absent ?? 0}</span>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="h-5 w-5 text-purple-400" />
                      <span className="font-semibold text-purple-300">Total</span>
                    </div>
                    <span className="text-2xl font-bold text-white">{stats.overall?.total ?? 0}</span>
                  </div>
                </div>

                {/* Risk Card / SPPU Insights */}
                <div className={`mt-4 p-4 rounded-xl border flex items-start gap-3 shadow-lg ${
                  stats.overall?.percentage < 75 
                  ? 'bg-red-500/20 border-red-500/40 text-red-100' 
                  : 'bg-green-500/20 border-green-500/40 text-green-100'
                }`}>
                  <AlertCircle className={`h-6 w-6 mt-1 flex-shrink-0 ${stats.overall?.percentage < 75 ? 'text-red-400' : 'text-green-400'}`} />
                  <div>
                    <h4 className="font-bold text-lg mb-1">SPPU 75% Rule Status</h4>
                    {stats.overall?.percentage < 75 ? (
                      <p>You need to attend the next <strong>{stats.overall?.neededForSafety}</strong> classes to safely reach 75%. Keep it up!</p>
                    ) : (
                      <p>You can safely miss <strong>{stats.overall?.canMiss}</strong> classes while maintaining 75% attendance.</p>
                    )}
                  </div>
                </div>
                
                {/* Condonation Alert */}
                {stats.overall?.percentage >= 65 && stats.overall?.percentage < 75 && (
                  <div className="mt-2 p-4 rounded-xl border bg-yellow-500/20 border-yellow-500/40 text-yellow-100 flex items-start gap-3 shadow-lg">
                    <AlertCircle className="h-6 w-6 mt-1 flex-shrink-0 text-yellow-400" />
                    <div>
                      <h4 className="font-bold text-lg mb-1">Condonation Notice</h4>
                      <p>You are in the 65%-75% condonation window. Medical or sports certificates are required for this term. Please submit them to your HOD.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Attendance Trend */}
          <AttendanceTrend data={trendData} />

          {/* Course-wise Attendance */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <Target className="h-6 w-6 text-purple-400" />
                Course Performance
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const courseStats = stats.courseWiseAttendance[course.code] || {
                  total: 0,
                  attended: 0,
                  absent: 0,
                  percentage: 0
                };
                
                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    stats={courseStats}
                    onViewDetails={handleViewCourseDetails}
                  />
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* Scan History Tab */}
        <TabsContent value="scan-history" className="space-y-8">
          {/* Scan History Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2">
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <QrCode className="h-6 w-6 text-purple-400" />
                QR Scan History
              </h3>
              <p className="text-purple-200 text-sm">Track all your QR code scans and attendance marks</p>
            </div>
            <div className="flex gap-2 mt-2 md:mt-0">
              <Button
                onClick={() => handleExport('csv')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all"
                aria-label="Export scan history as CSV"
              >
                <Download className="h-5 w-5 mr-2" /> Export CSV
              </Button>
              <Button
                onClick={() => handleExport('json')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-6 py-2"
              >
                <Download className="h-5 w-5 mr-2" /> Export JSON
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-300 transition-all duration-200 group-focus-within:text-purple-400" />
              <input
                type="text"
                placeholder="Search by course name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search scan history by course name or code"
                className="w-full pl-12 pr-4 py-3 bg-gradient-to-r from-white/10 to-purple-200/10 border border-white/20 rounded-2xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-md transition-all backdrop-blur-md hover:bg-white/20 focus:border-purple-400"
              />
            </div>
            <div className="min-w-[160px]">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full h-[48px] text-base font-medium bg-gradient-to-r from-white/10 to-purple-200/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-md transition-all backdrop-blur-md hover:bg-white/20 focus:border-purple-400">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border-white/20 text-white rounded-lg shadow-md backdrop-blur-sm">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PRESENT">Present</SelectItem>
                  <SelectItem value="LATE">Late</SelectItem>
                  <SelectItem value="ABSENT">Absent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Scan History List */}
          <div className="space-y-4">
            {filteredScanHistory.length > 0 ? (
              filteredScanHistory.map((scan, index) => (
                <Card key={index} className="bg-gradient-to-br from-purple-900/70 to-blue-900/70 border border-white/10 rounded-2xl shadow-lg p-6 hover:scale-[1.01] transition-all duration-300 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20">
                        <QrCode className="h-6 w-6 text-purple-400" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-semibold text-white text-lg">
                          {scan.courseName || 'Unknown Course'}
                        </h4>
                        {scan.courseCode && scan.courseCode !== 'N/A' && (
                          <p className="text-sm text-purple-200">Code: {scan.courseCode}</p>
                        )}
                        <p className="text-sm text-purple-200">
                          {scan.sessionTopic && scan.sessionTopic !== 'N/A' 
                            ? `Topic: ${scan.sessionTopic}` 
                            : `Session: ${scan.sessionId || 'N/A'}`
                          }
                        </p>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <div className="flex items-center gap-2 text-sm text-purple-200">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {scan.date ? new Date(scan.date).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-purple-200">
                        <Clock className="h-4 w-4" />
                        <span>
                          {scan.qrSessionTime || (scan.date ? new Date(scan.date).toLocaleTimeString() : 'N/A')}
                        </span>
                      </div>
                    </div>
                  </div>
                  {scan.status && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${
                        scan.status === 'PRESENT' 
                          ? 'bg-green-500/20 text-green-400 border-green-400/30' 
                          : scan.status === 'LATE'
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-400/30'
                          : 'bg-red-500/20 text-red-400 border-red-400/30'
                      }`}>
                        {scan.status === 'PRESENT' && <CheckCircle className="h-4 w-4 inline mr-1" />}
                        {scan.status === 'LATE' && <ClockIcon className="h-4 w-4 inline mr-1" />}
                        {scan.status === 'ABSENT' && <XCircle className="h-4 w-4 inline mr-1" />}
                        {scan.status}
                      </span>
                    </div>
                  )}
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <QrCode className="h-16 w-16 mx-auto mb-4 text-purple-400 opacity-50" />
                <h3 className="text-lg font-semibold text-white mb-2">No Scan History Found</h3>
                <p className="text-purple-200">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Start attending classes to build your scan history.'
                  }
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AttendanceTab; 