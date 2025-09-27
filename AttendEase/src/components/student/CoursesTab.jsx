import { useState, useEffect } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  Users, 
  TrendingUp, 
  Filter, 
  Search, 
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  GraduationCap,
  Award,
  Target,
  BarChart3,
  Star,
  CheckCircle,
  AlertCircle,
  Info,
  Plus,
  UserPlus
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const CoursesTab = () => {
  const { courses, loading, error, fetchAllCourses, requestEnrollment } = useStudent();
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [exporting, setExporting] = useState(false);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [availableCoursesLoading, setAvailableCoursesLoading] = useState(false);
  const [enrollingCourses, setEnrollingCourses] = useState(new Set());

  // Fetch available courses
  const fetchAvailableCourses = async () => {
    setAvailableCoursesLoading(true);
    try {
      const allCourses = await fetchAllCourses();
      // Filter out courses the student is already enrolled in
      const enrolledCourseIds = courses?.map(course => course.id) || [];
      const available = allCourses.filter(course => !enrolledCourseIds.includes(course.id));
      setAvailableCourses(available);
    } catch (error) {
      console.error('Error fetching available courses:', error);
      toast.error('Failed to fetch available courses');
    } finally {
      setAvailableCoursesLoading(false);
    }
  };

  // Handle enrollment request
  const handleEnrollmentRequest = async (courseId) => {
    setEnrollingCourses(prev => new Set([...prev, courseId]));
    try {
      await requestEnrollment(courseId);
      // Refresh available courses to update the UI
      await fetchAvailableCourses();
    } catch (error) {
      console.error('Error requesting enrollment:', error);
    } finally {
      setEnrollingCourses(prev => {
        const newSet = new Set(prev);
        newSet.delete(courseId);
        return newSet;
      });
    }
  };

  // Calculate course statistics
  const getCourseStats = () => {
    if (!courses) return { total: 0, active: 0, completed: 0, averageGrade: 0 };
    
    const total = courses.length;
    const active = courses.filter(course => course.status === 'active' || !course.status).length;
    const completed = courses.filter(course => course.status === 'completed').length;
    const averageGrade = courses.reduce((sum, course) => sum + (course.grade || 0), 0) / total || 0;
    
    return { total, active, completed, averageGrade };
  };

  // Filter courses based on search and filters
  const getFilteredCourses = () => {
    if (!courses) return [];
    
    return courses.filter(course => {
      const matchesSearch = searchQuery === '' || 
        course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.code.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSemester = semesterFilter === 'all' || 
        course.semester.toString() === semesterFilter;
      
      const matchesStatus = statusFilter === 'all' || 
        course.status === statusFilter;
      
      return matchesSearch && matchesSemester && matchesStatus;
    });
  };

  const handleExport = async (format) => {
    try {
      setExporting(true);
      // Mock export functionality - replace with actual API call
      const data = getFilteredCourses();
      const csvContent = [
        ['Course Code', 'Course Name', 'Semester', 'Status', 'Grade', 'Faculty'],
        ...data.map(course => [
          course.code,
          course.name,
          course.semester,
          course.status || 'active',
          course.grade || 'N/A',
          course.faculty?.name || 'N/A'
        ])
      ].map(row => row.join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `courses-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Courses exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export courses');
    } finally {
      setExporting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'completed':
        return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      default:
        return 'text-purple-400 bg-purple-500/20 border-purple-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />;
      case 'completed':
        return <Award className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  // Fetch available courses on component mount
  useEffect(() => {
    fetchAvailableCourses();
  }, [courses]); // Re-fetch when enrolled courses change

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    );
  }

  const stats = getCourseStats();
  const filteredCourses = getFilteredCourses();

  return (
    <div className="space-y-6">
      <Tabs defaultValue="enrolled" className="w-full">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="enrolled" className="tab-trigger">
            <BookOpen className="h-4 w-4 mr-2" />
            My Courses
          </TabsTrigger>
          <TabsTrigger value="available" className="tab-trigger">
            <Plus className="h-4 w-4 mr-2" />
            Available Courses
          </TabsTrigger>
        </TabsList>

        {/* Enrolled Courses Tab */}
        <TabsContent value="enrolled">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-purple-400" />
                My Courses
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {/* Filters */}
                <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-900/80 to-blue-900/80 rounded-xl p-6 border border-white/10 shadow-md mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-purple-400" />
                    Filter Courses
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="search-filter">Search</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                        <input
                          id="search-filter"
                          type="text"
                          placeholder="Search courses..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full h-12 pl-10 pr-3 bg-white/10 border-white/20 text-white rounded-lg focus:border-purple-400 focus:ring-purple-400/20"
                        />
                      </div>
                    </div>
                    {/* Semester Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="semester-filter">Semester</label>
                      <select
                        id="semester-filter"
                        value={semesterFilter}
                        onChange={(e) => setSemesterFilter(e.target.value)}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      >
                        <option value="all">All Semesters</option>
                        {Array.from(new Set(courses?.map(c => c.semester) || [])).sort().map(sem => (
                          <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                      </select>
                    </div>
                    {/* Status Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="status-filter">Status</label>
                      <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                    {/* Export Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleExport('csv')}
                        disabled={exporting}
                        className="w-28 h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center justify-center gap-2"
                        aria-label="Export as CSV"
                      >
                        {exporting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileSpreadsheet className="h-4 w-4" />
                        )}
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Courses List */}
                <div className="space-y-4">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((course) => (
                      <Card key={course.id} className="p-6 bg-gradient-to-br from-purple-700/30 to-blue-700/30 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-semibold text-white">{course.name}</h3>
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(course.status || 'active')}`}>
                                {getStatusIcon(course.status || 'active')}
                                <span className="ml-1 capitalize">{course.status || 'active'}</span>
                              </span>
                            </div>
                            <p className="text-purple-200 text-sm mb-3">{course.code} • Semester {course.semester}</p>
                            {course.faculty && (
                              <p className="text-purple-300 text-sm mb-3">Faculty: {course.faculty.name}</p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-purple-200">
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {course.students?.length || 0} students
                              </span>
                              {course.grade && (
                                <span className="flex items-center gap-1">
                                  <Award className="h-4 w-4" />
                                  Grade: {course.grade}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <button
                              className="px-3 py-1 border border-white/20 text-purple-200 hover:bg-white/10 rounded text-sm"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <Card className="p-8 bg-gradient-to-br from-purple-800/20 to-blue-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                      <div className="text-center">
                        <BookOpen className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-white mb-2">No Courses Found</h3>
                        <p className="text-purple-200">
                          {searchQuery || semesterFilter !== 'all' || statusFilter !== 'all'
                            ? 'No courses match your current filters.'
                            : "You don't have any courses enrolled yet."}
                        </p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Available Courses Tab */}
        <TabsContent value="available">
          <Card className="bg-gradient-to-br from-blue-800/60 to-purple-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Plus className="h-6 w-6 text-blue-400" />
                Available Courses
              </CardTitle>
              <p className="text-blue-200 text-sm mt-2">
                Browse and request enrollment in courses created by faculty
              </p>
            </CardHeader>
            <CardContent className="p-6">
              {availableCoursesLoading ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                </div>
              ) : availableCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableCourses.map((course) => (
                    <Card key={course.id} className="p-4 bg-gradient-to-br from-blue-700/30 to-purple-700/30 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-white mb-1">{course.name}</h3>
                            <p className="text-blue-200 text-sm mb-2">{course.code} • Semester {course.semester}</p>
                            {course.faculty && (
                              <p className="text-blue-300 text-sm mb-2">Faculty: {course.faculty.name}</p>
                            )}
                            <div className="flex items-center gap-2 text-sm text-blue-200">
                              <Users className="h-4 w-4" />
                              <span>{course.enrolledStudents || 0} students enrolled</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleEnrollmentRequest(course.id)}
                          disabled={enrollingCourses.has(course.id)}
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold shadow-md transition-all duration-200"
                        >
                          {enrollingCourses.has(course.id) ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Requesting...
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-4 w-4 mr-2" />
                              Request Enrollment
                            </>
                          )}
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 bg-gradient-to-br from-blue-800/20 to-purple-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <Plus className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No Available Courses</h3>
                    <p className="text-blue-200">
                      There are no additional courses available for enrollment at the moment.
                    </p>
                  </div>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CoursesTab;
