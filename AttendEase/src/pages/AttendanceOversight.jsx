import API_CONFIG from '@/config/api.config';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger } from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '../components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import {CalendarCheck2, Download, Filter, Edit, BarChart3} from 'lucide-react';
import toast from 'react-hot-toast';

const AttendanceOversight = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    courseId: '',
    studentId: '',
    dateFrom: '',
    dateTo: '',
    status: 'all'
  });
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [overrideForm, setOverrideForm] = useState({
    status: 'present',
    reason: ''
  });
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    type: 'course',
    courseId: '',
    dateFrom: '',
    dateTo: '',
    format: 'excel'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [attendanceRes, coursesRes, studentsRes] = await Promise.all([
        fetch(`${API_CONFIG.BASE_URL}/admin/attendance`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_CONFIG.BASE_URL}/admin/courses`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_CONFIG.BASE_URL}/admin/users?role=STUDENT`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [attendanceData, coursesData, studentsData] = await Promise.all([
        attendanceRes.json(),
        coursesRes.json(),
        studentsRes.json()
      ]);

      setAttendanceRecords(attendanceData.data || []);
      setCourses(coursesData.data || []);
      setStudents(Array.isArray(studentsData) ? studentsData : studentsData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const filteredRecords = attendanceRecords.filter(record => {
    if (filters.courseId && record.courseId !== filters.courseId) return false;
    if (filters.studentId && record.studentId !== filters.studentId) return false;
    if (filters.dateFrom && new Date(record.date) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(record.date) > new Date(filters.dateTo)) return false;
    if (filters.status !== 'all' && record.status !== filters.status) return false;
    return true;
  });

  const openOverrideModal = (record) => {
    setSelectedRecord(record);
    setOverrideForm({
      status: record.status,
      reason: ''
    });
    setOverrideModalOpen(true);
  };

  const handleOverride = async () => {
    if (!overrideForm.reason) {
      toast.error('Please provide a reason for the override');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/attendance/${selectedRecord.id}/override`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(overrideForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to override attendance');

      toast.success('Attendance record updated!');
      setOverrideModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to override attendance');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    if (!reportForm.courseId && reportForm.type === 'course') {
      toast.error('Please select a course');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        type: reportForm.type,
        format: reportForm.format,
        dateFrom: reportForm.dateFrom,
        dateTo: reportForm.dateTo
      });

      if (reportForm.courseId) {
        params.append('courseId', reportForm.courseId);
      }

      const res = await fetch(`/api/admin/attendance/report?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (reportForm.format === 'excel') {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance-report-${new Date().toISOString().split('T')[0]}.xlsx`;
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

  const exportAttendanceData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') {
          params.append(key, value);
        }
      });

      const res = await fetch(`/api/admin/attendance/export?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-data-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Data exported successfully!');
    } catch (error) {
      toast.error('Failed to export data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      present: 'default',
      absent: 'destructive',
      late: 'secondary',
      excused: 'outline'
    };
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 bobg-ae-bg-surface border border-ae-border"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Attendance Oversight</h1>
          <p className="text-white/70">View, manage, and report on attendance records</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setReportModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <BarChart3 className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
          <Button onClick={exportAttendanceData} className="bg-ae-bg-base text-ae-text-primary">
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="courseFilter">Course</Label>
              <Select value={filters.courseId} onValueChange={(value) => handleFilterChange('courseId', value)}>
                <SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div>
              <Label htmlFor="studentFilter">Student</Label>
              <Select value={filters.studentId} onValueChange={(value) => handleFilterChange('studentId', value)}>
                <SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="statusFilter">Status</Label>
              <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="excused">Excused</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records */}
      <Card className="card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5" />
            Attendance Records ({filteredRecords.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">
                    {students.find(s => s.id === record.studentId)?.name || 'Unknown'}
                  </TableCell>
                  <TableCell>
                    {courses.find(c => c.id === record.courseId)?.name || 'Unknown'}
                  </TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell>
                    {record.time ? new Date(record.time).toLocaleTimeString() : '-'}
                  </TableCell>
                  <TableCell>
                    {record.facultyName || '-'}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openOverrideModal(record)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Override Modal */}
      <Dialog open={overrideModalOpen} onOpenChange={setOverrideModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Override Attendance Record</DialogTitle>
            <DialogDescription>
              Update attendance status and provide a reason for the change
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select value={overrideForm.status} onValueChange={(value) => setOverrideForm({ ...overrideForm, status: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="excused">Excused</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reason" className="text-right">Reason</Label>
              <Input
                id="reason"
                value={overrideForm.reason}
                onChange={(e) => setOverrideForm({ ...overrideForm, reason: e.target.value })}
                className="col-span-3"
                placeholder="Reason for override..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleOverride}>
              Update Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Generate Attendance Report</DialogTitle>
            <DialogDescription>
              Generate detailed attendance reports for analysis
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reportType" className="text-right">Report Type</Label>
              <Select value={reportForm.type} onValueChange={(value) => setReportForm({ ...reportForm, type: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="course">Course Report</SelectItem>
                    <SelectItem value="student">Student Report</SelectItem>
                    <SelectItem value="faculty">Faculty Report</SelectItem>
                    <SelectItem value="summary">Summary Report</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            {reportForm.type === 'course' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="courseSelect" className="text-right">Course</Label>
                <Select value={reportForm.courseId} onValueChange={(value) => setReportForm({ ...reportForm, courseId: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectContent>
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </SelectTrigger>
                </Select>
              </div>
            )}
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
              <Label htmlFor="format" className="text-right">Format</Label>
              <Select value={reportForm.format} onValueChange={(value) => setReportForm({ ...reportForm, format: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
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

export default AttendanceOversight; 