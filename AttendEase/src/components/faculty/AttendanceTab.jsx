import { useState, useEffect } from 'react';
import { useFaculty } from '@/contexts/FacultyContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select"; // Ensure Select and related components are imported
import { FileSpreadsheet, Search, Download, Filter, Loader2, Bell, Calendar, AlertTriangle } from 'lucide-react'; // Import Calendar and AlertTriangle here
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';
import { TrendingUp } from 'lucide-react';

import { BarChart3 } from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import { CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import ChartJS from 'chart.js/auto';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const DEF_THRESHOLD = 75;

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
  const { 
    attendanceRecords, 
    attendanceLoading, 
    attendanceFilters, 
    setAttendanceFilters, 
    fetchAttendanceRecords,
    exportAttendance,
    classes,
    defaulters, 
    defaultersLoading, 
    fetchDefaulters,
    notifyDefaulter,
    notifyAllDefaulters
  } = useFaculty();
  
  const [dateFilter, setDateFilter] = useState(attendanceFilters.date || "");
  const [classFilter, setClassFilter] = useState(attendanceFilters.classId || "");
  const [studentFilter, setStudentFilter] = useState(attendanceFilters.studentId || "");
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('records');
  // Analytics state
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [expandedClass, setExpandedClass] = useState(null);
  // Defaulters state
  const [defaulterError, setDefaulterError] = useState(null);
  const [defaulterSuccess, setDefaulterSuccess] = useState(null);
  const [hasLoadedDefaulters, setHasLoadedDefaulters] = useState(false);
  // Add loading state for notify actions
  const [notifyLoading, setNotifyLoading] = useState(false);

  useEffect(() => {
    fetchAttendanceRecords();
  }, [fetchAttendanceRecords]);

  // Analytics fetch
  useEffect(() => {
    const handler = (e) => {
      if (e.detail === 'analytics') {
        console.log('Analytics tab selected, fetching analytics...');
        setAnalyticsLoading(true);
        setAnalyticsError(null);
        setAnalyticsData(null);
        fetch('/api/faculty/analytics', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        })
          .then(res => res.json())
          .then(data => {
            if (data.success) setAnalyticsData(data.data);
            else setAnalyticsError(data.message || 'Failed to fetch analytics');
          })
          .catch((err) => {
            setAnalyticsError('Failed to fetch analytics');
            console.error('Analytics fetch error:', err);
          })
          .finally(() => setAnalyticsLoading(false));
      }
    };
    window.addEventListener('facultyTabChange', handler);
    return () => window.removeEventListener('facultyTabChange', handler);
  }, []);

  // Defaulters fetch
  useEffect(() => {
    const handler = (e) => {
      if (e.detail === 'defaulters') {
        console.log('Defaulters tab selected, fetching defaulters...');
        fetchDefaulters();
      }
    };
    window.addEventListener('facultyTabChange', handler);
    return () => window.removeEventListener('facultyTabChange', handler);
  }, [fetchDefaulters]);

  const handleFilterChange = () => {
    const filters = {
      date: dateFilter,
      classId: classFilter === "all" ? "" : classFilter,
      studentId: studentFilter
    };
    setAttendanceFilters(filters);
    fetchAttendanceRecords(filters);
  };

  const handleExport = async (format) => {
    try {
      setExportLoading(true);
      setError(null);
      const filters = {
        date: dateFilter,
        classId: classFilter === "all" ? "" : classFilter,
        studentId: studentFilter,
        format: format
      };
      const data = await exportAttendance(filters);
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error(`Error exporting as ${format}:`, error);
      toast.error(`Failed to export as ${format}. Please try again.`);
    } finally {
      setExportLoading(false);
    }
  };

  const clearFilters = () => {
    setDateFilter("");
    setClassFilter("all");
    setStudentFilter("");
    const filters = { date: "", classId: "", studentId: "" };
    setAttendanceFilters(filters);
    fetchAttendanceRecords(filters);
  };

  // Defaulters notification handlers
  const handleNotifyDefaulter = async (studentId, classId) => {
    try {
      setNotifyLoading(true);
      await notifyDefaulter(studentId, classId);
      toast.success('Notification sent successfully');
      await fetchDefaulters();
    } catch (err) {
      toast.error('Failed to send notification');
    } finally {
      setNotifyLoading(false);
    }
  };
  const handleNotifyAll = async () => {
    try {
      setNotifyLoading(true);
      await notifyAllDefaulters();
      toast.success('Notifications sent to all defaulters');
      await fetchDefaulters();
    } catch (err) {
      toast.error('Failed to send notifications');
    } finally {
      setNotifyLoading(false);
    }
  };
  // Clear messages after 5 seconds
  useEffect(() => {
    if (defaulterSuccess || defaulterError) {
      const timer = setTimeout(() => {
        setDefaulterSuccess(null);
        setDefaulterError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [defaulterSuccess, defaulterError]);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="records">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="records" aria-label="Attendance Records Tab">Attendance Records</TabsTrigger>
          <TabsTrigger value="analytics" aria-label="Analytics Tab">Analytics</TabsTrigger>
          <TabsTrigger value="defaulters" aria-label="Defaulters Tab">Defaulters</TabsTrigger>
        </TabsList>
        {/* Records Tab */}
        <TabsContent value="records">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Calendar className="h-6 w-6 text-purple-400" />
                Attendance Records
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {/* Filters */}
                <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-900/80 to-blue-900/80 rounded-xl p-6 border border-white/10 shadow-md mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-purple-400" />
                    Filter Records
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* Date Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="date-filter">Filter by Date</label>
                      <input
                        id="date-filter"
                        type="date"
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        aria-label="Filter by Date"
                      />
                    </div>
                    {/* Class Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="class-filter">Filter by Class</label>
                      <Select value={classFilter} onValueChange={setClassFilter} aria-label="Filter by Class">
                        <SelectTrigger
                          id="class-filter"
                          className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                        >
                          <SelectValue placeholder="All Classes" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Classes</SelectItem>
                          {classes.map(cls => (
                            <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Student Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="student-filter">Filter by Student</label>
                      <input
                        id="student-filter"
                        type="text"
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                        value={studentFilter}
                        onChange={(e) => setStudentFilter(e.target.value)}
                        placeholder="Enter student name or roll"
                        aria-label="Filter by Student"
                      />
                    </div>
                    {/* Buttons */}
                    <div className="flex items-end gap-2 col-span-2">
                      <Button
                        onClick={handleFilterChange}
                        className="w-28 h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
                        aria-label="Apply Filters"
                      >
                        <Search className="h-4 w-4 mr-2" /> Apply
                      </Button>
                      <Button
                        onClick={clearFilters}
                        variant="outline"
                        className="w-28 h-12 border-white/20 text-purple-200 hover:bg-white/10 rounded-lg"
                        aria-label="Clear Filters"
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Export Buttons */}
                <div className="flex gap-4 items-center">
                  <Button onClick={() => handleExport('csv')} disabled={exportLoading} className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-4 py-2 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none" aria-label="Export as CSV">
                    {exportLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileSpreadsheet className="h-4 w-4 mr-2" />}
                    Export CSV
                  </Button>
                  <Button onClick={() => handleExport('json')} disabled={exportLoading} className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-4 py-2 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none" aria-label="Export as JSON">
                    {exportLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                    Export JSON
                  </Button>
                </div>
                
                {/* Attendance Table */}
                <div className="overflow-x-auto rounded-xl shadow-lg mt-8">
                  <Table className="min-w-full bg-gradient-to-br from-purple-900/60 to-blue-900/60 text-white rounded-xl">
                    <TableHeader className="sticky top-0 z-20 bg-gradient-to-r from-purple-900/80 to-blue-900/80">
                      <TableRow>
                        <TableHead className="px-4 py-3 text-left font-semibold text-purple-200">Date</TableHead>
                        <TableHead className="px-4 py-3 text-left font-semibold text-purple-200">Class</TableHead>
                        <TableHead className="px-4 py-3 text-left font-semibold text-purple-200">Student</TableHead>
                        <TableHead className="px-4 py-3 text-left font-semibold text-purple-200">Status</TableHead>
                        <TableHead className="px-4 py-3 text-left font-semibold text-purple-200">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceRecords.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-purple-300 py-8">No records found.</TableCell>
                        </TableRow>
                      ) : (
                        attendanceRecords.map((record) => (
                          <TableRow key={record.id} className="hover:bg-purple-800/30 focus-visible:ring-2 focus-visible:ring-purple-400 rounded-lg transition-all">
                            <TableCell className="px-4 py-3">{record.date}</TableCell>
                            <TableCell className="px-4 py-3">{record.className}</TableCell>
                            <TableCell className="px-4 py-3">{record.studentName}</TableCell>
                            <TableCell className="px-4 py-3">
                              <span className={`px-3 py-1 rounded-full font-semibold ${record.status === 'Present' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>{record.status}</span>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <Button size="sm" className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none" aria-label={`View details for ${record.studentName}`}>View</Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
                    {/* Analytics Tab */}
                    <TabsContent value="analytics">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl p-6 flex flex-col items-center">
                  <div className="text-3xl font-bold text-white">{analyticsData?.totalClasses ?? '--'}</div>
                  <div className="text-purple-200 mt-2">Total Classes</div>
                </Card>
                <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl p-6 flex flex-col items-center">
                  <div className="text-3xl font-bold text-white">{analyticsData?.averageAttendance ?? '--'}%</div>
                  <div className="text-purple-200 mt-2">Average Attendance</div>
                </Card>
                <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl p-6 flex flex-col items-center">
                  <div className="text-3xl font-bold text-white">{analyticsData?.defaulterCount ?? '--'}</div>
                  <div className="text-purple-200 mt-2">Defaulters</div>
                </Card>
              </div>

              {/* Monthly Attendance Trend Chart */}
              <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl p-6 mb-8">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                    Monthly Attendance Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="h-64 flex items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                    </div>
                  ) : analyticsError ? (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{analyticsError}</AlertDescription>
                    </Alert>
                  ) : (
                    <div className="h-64">
                      <Line
                        data={{
                          labels: analyticsData?.monthlyTrend?.map(item => item.month) || [],
                          datasets: [{
                            label: 'Attendance %',
                            data: analyticsData?.monthlyTrend?.map(item => item.attendance) || [],
                            backgroundColor: 'rgba(139, 92, 246, 0.2)',
                            borderColor: '#8b5cf6',
                            tension: 0.4
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              display: false
                            }
                          },
                          scales: {
                            y: {
                              min: 0,
                              max: 100,
                              ticks: {
                                color: '#c4b5fd',
                                callback: value => `${value}%`
                              }
                            },
                            x: {
                              ticks: {
                                color: '#c4b5fd'
                              }
                            }
                          }
                        }}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Class-wise Performance */}
              <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl p-6">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-indigo-400" />
                    Class-wise Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="h-64 flex items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                    </div>
                  ) : analyticsError ? (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{analyticsError}</AlertDescription>
                    </Alert>
                  ) : (
                    <div className="h-64">
                      <Bar
                        data={{
                          labels: analyticsData?.classPerformance?.map(item => item.className) || [],
                          datasets: [{
                            label: 'Attendance %',
                            data: analyticsData?.classPerformance?.map(item => item.attendance) || [],
                            backgroundColor: 'rgba(99, 102, 241, 0.7)',
                            borderRadius: 4
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              display: false
                            }
                          },
                          scales: {
                            y: {
                              min: 0,
                              max: 100,
                              ticks: {
                                color: '#c4b5fd',
                                callback: value => `${value}%`
                              }
                            },
                            x: {
                              ticks: {
                                color: '#c4b5fd'
                              }
                            }
                          }
                        }}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Defaulters Tab */}
            <TabsContent value="defaulters">
              <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 border-white/10 shadow-xl rounded-2xl">
                <CardHeader className="border-b border-white/10">
                  <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="h-6 w-6 text-red-400" />
                    Defaulters (Below {DEF_THRESHOLD}% attendance)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-purple-200 text-sm">
                      Students with attendance below minimum threshold
                    </div>
                    <Button 
                      onClick={handleNotifyAll}
                      disabled={notifyLoading || defaulters.length === 0}
                      className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                    >
                      {notifyLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Bell className="h-4 w-4 mr-2" />
                      )}
                      Notify All
                    </Button>
                  </div>

                  {defaultersLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                    </div>
                  ) : defaulters.length === 0 ? (
                    <div className="text-center text-purple-300 py-8">
                      No defaulters found
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-purple-200">Student</TableHead>
                          <TableHead className="text-purple-200">Class</TableHead>
                          <TableHead className="text-purple-200">Attendance</TableHead>
                          <TableHead className="text-purple-200">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {defaulters.map((defaulter, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{defaulter.studentName}</TableCell>
                            <TableCell>{defaulter.className}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <ProgressRing 
                                  percent={defaulter.attendancePercent} 
                                  size={40} 
                                  stroke={6}
                                  color={defaulter.attendancePercent < DEF_THRESHOLD ? '#f87171' : '#a78bfa'}
                                />
                                <span className="text-sm text-white/80">
                                  {defaulter.attendancePercent}%
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button 
                                size="sm"
                                onClick={() => handleNotifyDefaulter(defaulter.studentId, defaulter.classId)}
                                disabled={notifyLoading}
                                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                              >
                                {notifyLoading ? (
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                  <Mail className="h-4 w-4 mr-2" />
                                )}
                                Notify
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      );
    };

    export default AttendanceTab;
