import API_CONFIG from '@/config/api.config';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Calendar } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger } from '../components/ui/select';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {TrendingUp, Users, BookOpen, Activity, FileText} from 'lucide-react';
import toast from 'react-hot-toast';

const AnalyticsReports = () => {
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalClasses: 0,
    totalDepartments: 0,
    averageAttendance: 0,
    totalDefaulters: 0,
    activeClasses: 0,
    totalAnnouncements: 0
  });
  const [attendanceData, setAttendanceData] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    type: 'attendance',
    dateFrom: '',
    dateTo: '',
    department: '',
    course: '',
    format: 'excel'
  });
  const [dateRange, setDateRange] = useState('week');

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [metricsRes, attendanceRes, departmentRes] = await Promise.all([
        fetch(`${API_CONFIG.BASE_URL}/admin/analytics/metrics?range=${dateRange}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_CONFIG.BASE_URL}/admin/analytics/attendance?range=${dateRange}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_CONFIG.BASE_URL}/admin/analytics/departments`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [metricsData, attendanceData, departmentData] = await Promise.all([
        metricsRes.json(),
        attendanceRes.json(),
        departmentRes.json()
      ]);

      setMetrics(metricsData.data || {});
      setAttendanceData(attendanceData.data || []);
      setDepartmentStats(departmentData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    if (!reportForm.dateFrom || !reportForm.dateTo) {
      toast.error('Please select date range');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        type: reportForm.type,
        dateFrom: reportForm.dateFrom,
        dateTo: reportForm.dateTo,
        format: reportForm.format
      });

      if (reportForm.department) {
        params.append('department', reportForm.department);
      }
      if (reportForm.course) {
        params.append('course', reportForm.course);
      }

      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/analytics/reports?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (reportForm.format === 'excel') {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportForm.type}-report-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const data = await res.json();
        // Handle JSON report display
        console.log('Report data:', data);
      }

      toast.success('Report generated successfully!');
      setReportModalOpen(false);
    } catch (error) {
      toast.error(error.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const getAttendancePercentage = (present, total) => {
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  };

  const getTrendIcon = (value, previousValue) => {
    if (value > previousValue) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (value < previousValue) return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
    return <TrendingUp className="w-4 h-4 text-gray-500" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Analytics & Reports</h1>
          <p className="text-white/70">View key metrics and generate comprehensive reports</p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </SelectTrigger>
          </Select>
          <Button onClick={() => setReportModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <Users className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">
                {metrics.totalStudents}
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
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">
                {metrics.totalClasses}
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
              <div className="p-3 rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">
                {metrics.averageAttendance}%
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-white/70">
              Average Attendance
            </CardDescription>
            <p className="text-sm text-white/50 mt-1">
              Overall attendance rate
            </p>
          </CardContent>
        </Card>

        <Card className="card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">
                {metrics.totalDefaulters}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-white/70">
              Defaulters
            </CardDescription>
            <p className="text-sm text-white/50 mt-1">
              Students with low attendance
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="attendance" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Attendance Analytics
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Department Stats
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Trends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Attendance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.isArray(attendanceData) && attendanceData.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 rounded-lg bg-blue-100">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{item.courseName}</h4>
                        <p className="text-sm text-gray-400">{item.facultyName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl font-bold text-white">
                          {getAttendancePercentage(item.present, item.total)}%
                        </span>
                        {getTrendIcon(item.present, item.previousPresent)}
                      </div>
                      <p className="text-sm text-gray-400">
                        {item.present}/{item.total} students
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Department Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departmentStats.map((dept) => (
                  <div key={dept.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{dept.name}</h4>
                      <Badge variant="secondary">{dept.studentCount} students</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Faculty:</span>
                        <span className="text-white">{dept.facultyCount}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Classes:</span>
                        <span className="text-white">{dept.classCount}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Avg Attendance:</span>
                        <span className="text-white">{dept.averageAttendance}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Attendance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-500 mb-1">
                      {metrics.averageAttendance}%
                    </div>
                    <div className="text-sm text-gray-400">Current Average</div>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-500 mb-1">
                      {metrics.activeClasses}
                    </div>
                    <div className="text-sm text-gray-400">Active Classes</div>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-500 mb-1">
                      {metrics.totalDefaulters}
                    </div>
                    <div className="text-sm text-gray-400">Defaulters</div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-white mb-2">Weekly Attendance Trend</h4>
                  <div className="h-32 flex items-end space-x-2">
                    {[65, 72, 68, 75, 80, 78, 82].map((value, index) => (
                      <div key={index} className="flex-1 bg-blue-500 rounded-t" style={{ height: `${value}%` }}>
                        <div className="text-xs text-center text-white mt-1">{value}%</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Generation Modal */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Generate Report</DialogTitle>
            <DialogDescription>
              Generate comprehensive reports for analysis and decision making
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reportType" className="text-right">Report Type</Label>
              <Select value={reportForm.type} onValueChange={(value) => setReportForm({ ...reportForm, type: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="attendance">Attendance Report</SelectItem>
                    <SelectItem value="student">Student Performance</SelectItem>
                    <SelectItem value="faculty">Faculty Activity</SelectItem>
                    <SelectItem value="department">Department Summary</SelectItem>
                    <SelectItem value="comprehensive">Comprehensive Report</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="dateFrom" className="text-right">From Date</Label>
              <Input
                type="date"
                value={reportForm.dateFrom}
                onChange={(e) => setReportForm({ ...reportForm, dateFrom: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="dateTo" className="text-right">To Date</Label>
              <Input
                type="date"
                value={reportForm.dateTo}
                onChange={(e) => setReportForm({ ...reportForm, dateTo: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="department" className="text-right">Department</Label>
              <Select value={reportForm.department} onValueChange={(value) => setReportForm({ ...reportForm, department: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departmentStats.map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="format" className="text-right">Format</Label>
              <Select value={reportForm.format} onValueChange={(value) => setReportForm({ ...reportForm, format: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={generateReport}>
              Generate Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnalyticsReports; 