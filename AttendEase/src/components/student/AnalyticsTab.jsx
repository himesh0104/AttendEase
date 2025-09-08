import { useState } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Loader2, TrendingUp, TrendingDown, Download, QrCode, Award, Info, Star } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Calendar } from 'lucide-react';

// Helper: Animated circular progress ring
const ProgressRing = ({ percent = 0, size = 80, stroke = 10, color = '#a78bfa', bg = '#2d1e5f' }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="drop-shadow-glow">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={c - (c * percent) / 100}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,2,.6,1)' }}
      />
      <text x="50%" y="54%" textAnchor="middle" className="font-bold text-xl fill-purple-100" dominantBaseline="middle">{percent}%</text>
    </svg>
  );
};

const AttendanceTab = () => {
  const { loading, error, courses, attendance, scanHistory, exportScanHistory, getAttendanceStats } = useStudent();
  const [activeView, setActiveView] = useState('overview');

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 bg-red-900/20 border border-red-500/30 rounded-lg">
        Error loading attendance data: {error}
      </div>
    );
  }

  const stats = getAttendanceStats();
  const statsArray = Object.values(stats.courseWiseAttendance);
  const overallPercentage = stats.overall.percentage ?? 0;
  const presentStreak = (() => {
    let streak = 0;
    const sorted = [...attendance].sort((a, b) => new Date(b.date) - new Date(a.date));
    for (const a of sorted) {
      if (a.status === 'PRESENT') streak++;
      else break;
    }
    return streak;
  })();

  const handleExport = async (format) => {
    try {
      const data = await exportScanHistory(format);
      const blob = new Blob([data], {
        type: format === 'csv' ? 'text/csv' : 'application/json'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scan-history-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="space-y-10">
      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg">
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
          <Card className="bg-gradient-to-br from-purple-900/80 to-blue-900/80 border border-white/10 rounded-3xl shadow-2xl p-8 flex flex-col md:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <ProgressRing percent={overallPercentage} size={110} stroke={13} />
              {presentStreak > 1 && (
                <div className="flex items-center gap-2 mt-2 bg-green-500/10 border border-green-400/30 px-3 py-1 rounded-full text-green-300 font-semibold text-sm animate-pulse">
                  <Star className="h-4 w-4" /> {presentStreak} day present streak
                </div>
              )}
            </div>
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex items-center gap-3 mb-2">
                <Award className="h-6 w-6 text-purple-300" />
                <span className="text-2xl font-bold text-white">Overall Attendance</span>
              </div>
              <div className="flex gap-6 text-lg">
                <span className="text-green-300 flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Present: {stats.overall.attended ?? 0}</span>
                <span className="text-red-300 flex items-center gap-2"><TrendingDown className="h-5 w-5" /> Absent: {stats.overall.absent ?? 0}</span>
                <span className="text-purple-200 flex items-center gap-2"><Info className="h-5 w-5" /> Total: {stats.overall.total ?? 0}</span>
              </div>
            </div>
          </Card>

          {/* Course-wise Attendance */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const courseStats = stats.courseWiseAttendance[course.code] || {
                total: 0,
                attended: 0,
                absent: 0,
                percentage: 0
              };
              const statusColor = courseStats.percentage >= 90
                ? 'bg-green-500/20 text-green-300 border-green-400/30'
                : courseStats.percentage >= 75
                ? 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30'
                : 'bg-red-500/20 text-red-300 border-red-400/30';
              return (
                <Card key={course.id} className="bg-gradient-to-br from-purple-900/60 to-blue-900/60 border border-white/10 rounded-2xl shadow-xl p-6 flex flex-col gap-4 hover:scale-[1.02] transition-transform">
                  <div className="flex items-center gap-3 mb-2">
                    <QrCode className="h-6 w-6 text-purple-400" />
                    <span className="text-lg font-bold text-white">
                      {cls?.name ? `${cls.name}${course?.name ? ` (${course.name})` : ''}` : course.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <ProgressRing percent={courseStats.percentage} size={60} stroke={8} color={courseStats.percentage >= 75 ? '#a7f3d0' : '#facc15'} bg="#312e81" />
                    <div className="flex flex-col gap-1">
                      <span className="text-2xl font-bold text-white">{courseStats.percentage}%</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${statusColor}`}>{courseStats.percentage >= 90 ? 'Excellent' : courseStats.percentage >= 75 ? 'Good' : 'Needs Attention'}</span>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-green-300 flex items-center gap-1"><TrendingUp className="h-4 w-4" /> {courseStats.attended} Present</span>
                    <span className="text-red-300 flex items-center gap-1"><TrendingDown className="h-4 w-4" /> {courseStats.absent} Absent</span>
                    <span className="text-purple-200 flex items-center gap-1"><Info className="h-4 w-4" /> {courseStats.total} Total</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Scan History Tab */}
        <TabsContent value="scan-history" className="space-y-8">
          {/* Scan History Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white">QR Scan History</h3>
              <p className="text-purple-200 text-sm">Track all your QR code scans and attendance marks</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleExport('csv')}
                className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold px-6 py-2"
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

          {/* Scan History List */}
          <div className="space-y-4">
            {scanHistory && scanHistory.length > 0 ? (
              scanHistory.map((scan, index) => (
                <Card key={index} className="bg-gradient-to-br from-purple-900/70 to-blue-900/70 border border-white/10 rounded-2xl shadow-lg p-4 hover:scale-[1.01] transition-transform">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-purple-500/20">
                        <QrCode className="h-5 w-5 text-purple-400" />
                      </div>
                      <div>
                        <h4 className="font-medium text-white">
                          {scan.courseName || 'Unknown Course'}
                        </h4>
                        <p className="text-sm text-purple-200">
                          {scan.courseCode && scan.courseCode !== 'N/A' ? `Code: ${scan.courseCode}` : ''}
                        </p>
                        <p className="text-sm text-purple-200">
                          {scan.sessionTopic && scan.sessionTopic !== 'N/A' 
                            ? `Topic: ${scan.sessionTopic}` 
                            : `Session: ${scan.sessionId || 'N/A'}`
                          }
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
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
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        scan.status === 'PRESENT' 
                          ? 'bg-green-500/20 text-green-400' 
                          : scan.status === 'LATE'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {scan.status}
                      </span>
                    </div>
                  )}
                </Card>
              ))
            ) : (
              <div className="text-purple-200">No scan history available yet.</div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AttendanceTab;
