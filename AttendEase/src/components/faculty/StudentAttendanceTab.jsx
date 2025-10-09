import { useState, useEffect } from 'react';
import { useFaculty } from '@/contexts/FacultyContext';
import { facultyService } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, EyeOff } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Users, 
  Filter, 
  TrendingUp, 
  XCircle,
  Download,
  FileSpreadsheet,
  Loader2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar
} from 'lucide-react'; // Consolidated imports
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'react-hot-toast';
import { Line, Bar } from 'react-chartjs-2';
import { CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import ChartJS from 'chart.js/auto';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);


const StudentAttendanceTab = () => {
  const { classes } = useFaculty();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [students, setStudents] = useState([]);
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch students for selected class
  useEffect(() => {
    if (selectedClass && selectedClass !== 'all') {
      fetchStudentsForClass(selectedClass);
    }
  }, [selectedClass]);

  // Fetch attendance data for selected student
  useEffect(() => {
    if (selectedStudent && selectedStudent !== 'all' && selectedClass && selectedClass !== 'all') {
      fetchStudentAttendance(selectedStudent, selectedClass);
    }
  }, [selectedStudent, selectedClass, dateFilter]);

  const fetchStudentsForClass = async (classId) => {
    try {
      setLoading(true);
      const response = await facultyService.getStudentsForClass(classId);
      if (response.success) {
        setStudents(response.students);
      } else {
        setError(response.message || 'Failed to fetch students');
      }
    } catch (err) {
      setError('Failed to fetch students');
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentAttendance = async (studentId, classId) => {
    try {
      setLoading(true);
      const params = {};
      if (dateFilter) params.date = dateFilter;
      
      const response = await facultyService.getStudentAttendance(classId, studentId, params);
      if (response.success) {
        setStudentAttendance(response.attendance);
      } else {
        setError(response.message || 'Failed to fetch attendance');
      }
    } catch (err) {
      setError('Failed to fetch attendance');
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportStudentAttendance = async (format = 'csv') => {
    if (!selectedStudent || selectedStudent === 'all' || !selectedClass || selectedClass === 'all') {
      toast.error('Please select a specific student and class first');
      return;
    }

    try {
      setLoading(true);
      const params = {
        format,
        date: dateFilter
      };

      const blob = await facultyService.exportStudentAttendance(selectedClass, selectedStudent, params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `student-attendance-${selectedStudent}-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error('Failed to export attendance');
      console.error('Export error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceStats = () => {
    if (!studentAttendance.length) return { present: 0, absent: 0, total: 0, percentage: 0 };
    
    const present = studentAttendance.filter(a => a.status && a.status.toLowerCase() === 'present').length;
    const total = studentAttendance.length;
    const absent = studentAttendance.filter(a => a.status && a.status.toLowerCase() === 'absent').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    
    return { present, absent, total, percentage };
  };

  const getChartData = () => {
    const stats = getAttendanceStats();
    return {
      labels: ['Present', 'Absent'],
      datasets: [{
        data: [stats.present, stats.absent],
        backgroundColor: ['#10b981', '#ef4444'],
        borderColor: ['#059669', '#dc2626'],
        borderWidth: 1
      }]
    };
  };

  const getWeeklyData = () => {
    const weeklyData = {};
    studentAttendance.forEach(record => {
      const date = new Date(record.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { present: 0, absent: 0, total: 0 };
      }
      
      if (record.status && record.status.toLowerCase() === 'present') {
        weeklyData[weekKey].present++;
      } else if (record.status && record.status.toLowerCase() === 'absent') {
        weeklyData[weekKey].absent++;
      }
      weeklyData[weekKey].total++;
    });

    const sortedWeeks = Object.keys(weeklyData).sort();
    return {
      labels: sortedWeeks.map(week => new Date(week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: 'Present',
        data: sortedWeeks.map(week => weeklyData[week].present),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.1
      }, {
        label: 'Absent',
        data: sortedWeeks.map(week => weeklyData[week].absent),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1
      }]
    };
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedStudentData = students.find(s => s.id === selectedStudent);

  return (
    <div className="space-y-6">
      {error && (
        <Alert className="bg-red-500/20 border-red-500/50 text-red-200">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="h-5 w-5" />
            Student Attendance Records
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4 items-end">
            {/* Select Class */}
            <div className="flex flex-col flex-1 min-w-[220px]">
              <label className="text-purple-200 text-sm mb-2 block">Select Class</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full">
                  <SelectValue placeholder="Choose a class" />
                </SelectTrigger>
                <SelectContent className="bg-purple-900 border-purple-700">
                  <SelectItem value="all" className="text-white">All Classes</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id} className="text-white">
                      {cls.name} ({cls.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Filter */}
            <div className="flex flex-col flex-1 min-w-[220px]">
              <label className="text-purple-200 text-sm mb-2 block">Date Filter (Optional)</label>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full"
                placeholder="Filter by date"
              />
            </div>

            {/* Search Students */}
            <div className="flex flex-col flex-1 min-w-[220px]">
              <label className="text-purple-200 text-sm mb-2 block">Search Students</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 pl-10 w-full"
                  placeholder="Search students..."
                />
              </div>
            </div>

            {/* Export Buttons */}
            {selectedClass && selectedClass !== 'all' && selectedStudent && selectedStudent !== 'all' && (
              <div className="flex gap-2 min-w-[220px]">
                <Button
                  onClick={() => exportStudentAttendance('csv')}
                  disabled={loading}
                  className="h-12 w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg shadow-md"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                  Export CSV
                </Button>
                <Button
                  onClick={() => exportStudentAttendance('json')}
                  disabled={loading}
                  className="h-12 w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow-md"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  Export JSON
                </Button>
              </div>
            )}
          </div>

          {/* Select Student */}
          {selectedClass && selectedClass !== 'all' && (
            <div className="flex flex-col flex-1 min-w-[220px] mt-4">
              <label className="text-purple-200 text-sm mb-2 block">Select Student</label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full">
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent className="bg-purple-900 border-purple-700">
                  <SelectItem value="all" className="text-white">All Students</SelectItem>
                  {filteredStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id} className="text-white">
                      {student.name} ({student.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedStudent && selectedStudent !== 'all' && selectedStudentData && (
        <>
          {/* Student Info */}
          <Card className="bg-white/5 backdrop-blur-lg border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="h-5 w-5" />
                {selectedStudentData.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-purple-200">
                <div>
                  <span className="text-sm">Email:</span>
                  <p className="font-semibold text-white">{selectedStudentData.email}</p>
                </div>
                <div>
                  <span className="text-sm">Student ID:</span>
                  <p className="font-semibold text-white">{selectedStudentData.studentId}</p>
                </div>
                <div>
                  <span className="text-sm">Class:</span>
                  <p className="font-semibold text-white">{classes.find(c => c.id === selectedClass)?.name}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Overview */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-white/10 p-2 rounded-xl border border-white/10">
              <TabsTrigger value="overview" className="tab-trigger">
                <TrendingUp className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="details" className="tab-trigger">
                <Calendar className="h-4 w-4 mr-2" />
                Detailed Records
              </TabsTrigger>
              <TabsTrigger value="analytics" className="tab-trigger">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card className="bg-white/5 backdrop-blur-lg border-white/10">
                <CardContent className="p-6">
                {loading ? (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
        <Skeleton className="h-8 w-8 mx-auto rounded-full mb-2" />
        <Skeleton className="h-6 w-16 mx-auto" />
        <Skeleton className="h-4 w-24 mx-auto mt-1" />
      </div>
    ))}
  </div>
) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {(() => {
                        const stats = getAttendanceStats();
                        return (
                          <>
                            <div className="text-center p-4 rounded-xl bg-green-500/20 border border-green-500/30">
                              <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-white">{stats.present}</div>
                              <div className="text-green-200 text-sm">Present</div>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-red-500/20 border border-red-500/30">
                              <XCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-white">{stats.absent}</div>
                              <div className="text-red-200 text-sm">Absent</div>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-blue-500/20 border border-blue-500/30">
                              <Clock className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-white">{stats.total}</div>
                              <div className="text-blue-200 text-sm">Total Classes</div>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-purple-500/20 border border-purple-500/30">
                              <TrendingUp className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-white">{stats.percentage}%</div>
                              <div className="text-purple-200 text-sm">Attendance Rate</div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="details">
              <Card className="bg-white/5 backdrop-blur-lg border-white/10">
                <CardContent className="p-6">
                {loading ? (
  <div className="space-y-3">
    <Skeleton className="h-10 w-full rounded-md" />
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton key={i} className="h-8 w-full rounded-md" />
    ))}
  </div>
) : studentAttendance.length > 0 ? (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-white">Date</TableHead>
                            <TableHead className="text-white">Time</TableHead>
                            <TableHead className="text-white">Status</TableHead>
                            <TableHead className="text-white">Marked At</TableHead>
                            <TableHead className="text-white">Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {studentAttendance.map((record, index) => (
                            <TableRow key={index}>
                              <TableCell className="text-white">
                                {new Date(record.date).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-white">
                                {record.date ? new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'N/A'}
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={record.status === 'present' ? 'default' : 'destructive'}
                                  className={record.status === 'present' ? 'bg-green-500' : 'bg-red-500'}
                                >
                                  {record.status === 'present' ? (
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                  ) : (
                                    <XCircle className="h-3 w-3 mr-1" />
                                  )}
                                  {record.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-white">
                                {record.created_at
                                  ? new Date(record.created_at).toLocaleString()
                                  : record.updated_at
                                    ? new Date(record.updated_at).toLocaleString()
                                    : record.createdAt
                                      ? new Date(record.createdAt).toLocaleString()
                                      : record.updatedAt
                                        ? new Date(record.updatedAt).toLocaleString()
                                        : 'N/A'}
                              </TableCell>
                              <TableCell className="text-white">
                                {record.notes || '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                      <p className="text-purple-200">No attendance records found for this student.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics">
              <Card className="bg-white/5 backdrop-blur-lg border-white/10">
                <CardContent className="p-6">
                {loading ? (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <Skeleton className="h-5 w-56 mb-4" />
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
    <div>
      <Skeleton className="h-5 w-56 mb-4" />
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
  </div>
) : studentAttendance.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Attendance Distribution</h3>
                        <div className="h-64">
                          <Bar 
                            data={getChartData()}
                            options={{
                              responsive: true,
                              maintainAspectRatio: false,
                              plugins: {
                                legend: {
                                  labels: { color: '#e2e8f0' }
                                }
                              }
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Weekly Attendance Trend</h3>
                        <div className="h-64">
                          <Line 
                            data={getWeeklyData()}
                            options={{
                              responsive: true,
                              maintainAspectRatio: false,
                              plugins: {
                                legend: {
                                  labels: { color: '#e2e8f0' }
                                }
                              },
                              scales: {
                                y: {
                                  ticks: { color: '#e2e8f0' }
                                },
                                x: {
                                  ticks: { color: '#e2e8f0' }
                                }
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                      <p className="text-purple-200">No data available for analytics.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default StudentAttendanceTab;