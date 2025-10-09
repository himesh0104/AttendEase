import { useState, useEffect } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button'; 
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Skeleton, SkeletonCardGrid } from '../ui/skeleton';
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
  const [availableSearchQuery, setAvailableSearchQuery] = useState('');
  const [availableSemesterFilter, setAvailableSemesterFilter] = useState('all');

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
      toast.success('Enrollment request submitted successfully');
    } catch (error) {
      console.error('Error requesting enrollment:', error);
      toast.error('Failed to request enrollment');
    } finally {
      setEnrollingCourses(prev => {
        const newSet = new Set(prev);
        newSet.delete(courseId);
        return newSet;
      });
    }
  };

  // Filter enrolled courses based on search and filters
  const getFilteredCourses = () => {
    if (!courses) return [];
    
    return courses.filter(course => {
      const matchesSearch = course.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           course.code?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSemester = semesterFilter === 'all' || course.semester?.toString() === semesterFilter;
      const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
      
      return matchesSearch && matchesSemester && matchesStatus;
    });
  };

  // Filter available courses
  const getFilteredAvailableCourses = () => {
    if (!availableCourses) return [];
    
    return availableCourses.filter(course => {
      const matchesSearch = course.name?.toLowerCase().includes(availableSearchQuery.toLowerCase()) ||
                           course.code?.toLowerCase().includes(availableSearchQuery.toLowerCase());
      const matchesSemester = availableSemesterFilter === 'all' || course.semester?.toString() === availableSemesterFilter;
      
      return matchesSearch && matchesSemester;
    });
  };

  const handleExport = async (format, type = 'enrolled') => {
    setExporting(true);
    try {
      let data = [];
      let filename = '';

      if (type === 'enrolled') {
        const filteredCourses = getFilteredCourses();
        data = filteredCourses.map(course => ({
          'Course Code': course.code || '',
          'Course Name': course.name || '',
          'Semester': course.semester || '',
          'Status': course.status || 'active',
          'Grade': course.grade || '',
          'Faculty': course.faculty?.name || '',
        }));
        filename = 'enrolled-courses';
      } else {
        const filteredAvailable = getFilteredAvailableCourses();
        data = filteredAvailable.map(course => ({
          'Course Code': course.code || '',
          'Course Name': course.name || '',
          'Semester': course.semester || '',
          'Status': 'Available',
          'Grade': 'N/A',
          'Faculty': course.faculty?.name || '',
        }));
        filename = 'available-courses';
      }

      if (format === 'csv') {
        const csvContent = [
          Object.keys(data[0] || {}).join(','),
          ...data.map(row => Object.values(row).map(value => `"${value}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else if (format === 'json') {
        const jsonContent = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
      
      toast.success(`${type} courses exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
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

  // Fetch available courses on component mount and when enrolled courses change
  useEffect(() => {
    fetchAvailableCourses();
  }, [courses]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
          <div className="border-b border-white/10 p-6">
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-5 w-48" />
            </div>
          </div>
          <div className="p-6">
            <Skeleton className="h-10 w-full mb-4 rounded-xl" />
            <SkeletonCardGrid count={6} />
          </div>
        </div>
      </div>
    );
  }

  const filteredCourses = getFilteredCourses();
  const filteredAvailableCourses = getFilteredAvailableCourses();

  return (
    <div className="space-y-6">
      <Tabs defaultValue="enrolled" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white/10 backdrop-blur-sm border-white/20 rounded-xl p-1">
          <TabsTrigger 
            value="enrolled" 
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Enrolled Courses
          </TabsTrigger>
          <TabsTrigger 
            value="available" 
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg"
          >
            <GraduationCap className="h-4 w-4 mr-2" />
            Available Courses
          </TabsTrigger>
        </TabsList>

        {/* Enrolled Courses Tab */}
        <TabsContent value="enrolled">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-purple-400" />
                My Enrolled Courses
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
                  <div className="space-y-4">
                    {/* Filter Inputs Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Search Filter */}
                      <div>
                        <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="search-filter">
                          Search
                        </label>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                          <input
                            id="search-filter"
                            type="text"
                            placeholder="Search courses..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-12 pl-10 pr-3 bg-white/10 border border-white/20 text-white rounded-lg focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 focus:outline-none"
                          />
                        </div>
                      </div>
                      {/* Semester Filter */}
                      <div>
                        <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="semester-filter">
                          Semester
                        </label>
                        <select
                          id="semester-filter"
                          value={semesterFilter}
                          onChange={(e) => setSemesterFilter(e.target.value)}
                          className="w-full h-12 bg-white/10 border border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 focus:outline-none"
                        >
                          <option value="all">All Semesters</option>
                          {Array.from(new Set(courses?.map(c => c.semester) || [])).sort((a, b) => a - b).map(sem => (
                            <option key={sem} value={sem}>Semester {sem}</option>
                          ))}
                        </select>
                      </div>
                      {/* Status Filter */}
                      <div>
                        <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="status-filter">
                          Status
                        </label>
                        <select
                          id="status-filter"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="w-full h-12 bg-white/10 border border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 focus:outline-none"
                        >
                          <option value="all">All Status</option>
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                          <option value="pending">Pending</option>
                        </select>
                      </div>
                      {/* Export Buttons Column - Stacked Vertically */}
                      <div className="flex flex-col gap-2">
                        <Button 
                          onClick={() => handleExport('csv', 'enrolled')} 
                          disabled={exporting || filteredCourses.length === 0} 
                          className="h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center justify-center gap-2 transition-colors" 
                          aria-label="Export CSV"
                        >
                          {exporting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                          {exporting ? 'Exporting...' : 'Export CSV'}
                        </Button>
                        <Button 
                          onClick={() => handleExport('json', 'enrolled')} 
                          disabled={exporting || filteredCourses.length === 0} 
                          className="h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center justify-center gap-2 transition-colors" 
                          aria-label="Export JSON"
                        >
                          {exporting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                          {exporting ? 'Exporting...' : 'Export JSON'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enrolled Courses List */}
                <div className="space-y-4">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((course) => (
                      <Card key={course.id} className="p-6 bg-gradient-to-br from-purple-700/30 to-blue-700/30 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl">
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
                              {course.grade && (
                                <span className="flex items-center gap-1">
                                  <Award className="h-4 w-4" />
                                  Grade: {course.grade}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 ml-4">
                            <button
                              className="px-3 py-1 border border-white/20 text-purple-200 hover:bg-white/10 rounded text-sm transition-colors"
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
        <TabsContent value="available" className="mt-0">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-purple-400" />
                Available Courses
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {availableCoursesLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                  </div>
                ) : (
                  <>
                    {/* Filters for Available Courses */}
                    <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-900/80 to-blue-900/80 rounded-xl p-6 border border-white/10 shadow-md mb-6">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Filter className="h-5 w-5 text-purple-400" />
                        Filter Available Courses
                      </h3>
                      <div className="space-y-4">
                        {/* Filter Inputs Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Search Filter */}
                          <div>
                            <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="available-search-filter">
                              Search
                            </label>
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                              <input
                                id="available-search-filter"
                                type="text"
                                placeholder="Search available courses..."
                                value={availableSearchQuery}
                                onChange={(e) => setAvailableSearchQuery(e.target.value)}
                                className="w-full h-12 pl-10 pr-3 bg-white/10 border border-white/20 text-white rounded-lg focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 focus:outline-none"
                              />
                            </div>
                          </div>
                          {/* Semester Filter */}
                          <div>
                            <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="available-semester-filter">
                              Semester
                            </label>
                            <select
                              id="available-semester-filter"
                              value={availableSemesterFilter}
                              onChange={(e) => setAvailableSemesterFilter(e.target.value)}
                              className="w-full h-12 bg-white/10 border border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 focus:outline-none"
                            >
                              <option value="all">All Semesters</option>
                              {Array.from(new Set(availableCourses?.map(c => c.semester) || [])).sort((a, b) => a - b).map(sem => (
                                <option key={sem} value={sem}>Semester {sem}</option>
                              ))}
                            </select>
                          </div>
                          {/* Export Buttons Column - Stacked Vertically */}
                          <div className="flex flex-col gap-2">
                            <Button 
                              onClick={() => handleExport('csv', 'available')} 
                              disabled={exporting || filteredAvailableCourses.length === 0} 
                              className="h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center justify-center gap-2 transition-colors" 
                              aria-label="Export CSV"
                            >
                              {exporting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <FileSpreadsheet className="h-4 w-4" />
                              )}
                              {exporting ? 'Exporting...' : 'Export CSV'}
                            </Button>
                            <Button 
                              onClick={() => handleExport('json', 'available')} 
                              disabled={exporting || filteredAvailableCourses.length === 0} 
                              className="h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center justify-center gap-2 transition-colors" 
                              aria-label="Export JSON"
                            >
                              {exporting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <FileText className="h-4 w-4" />
                              )}
                              {exporting ? 'Exporting...' : 'Export JSON'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Available Courses List */}
                    <div className="space-y-4">
                      {filteredAvailableCourses.length > 0 ? (
                        filteredAvailableCourses.map((course) => (
                          <Card key={course.id} className="p-6 bg-gradient-to-br from-purple-700/30 to-blue-700/30 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-xl font-semibold text-white">{course.name}</h3>
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-purple-400 bg-purple-500/20 border border-purple-500/30">
                                    <Info className="h-4 w-4" />
                                    <span className="ml-1">Available</span>
                                  </span>
                                </div>
                                <p className="text-purple-200 text-sm mb-3">{course.code} • Semester {course.semester}</p>
                                {course.faculty && (
                                  <p className="text-purple-300 text-sm mb-3">Faculty: {course.faculty.name}</p>
                                )}
                                <div className="flex items-center gap-4 text-sm text-purple-200">
                                  <span className="flex items-center gap-1">
                                    <Users className="h-4 w-4" />
                                    {course.students?.length || 0} students enrolled
                                  </span>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2 ml-4">
                                <button
                                  onClick={() => handleEnrollmentRequest(course.id)}
                                  disabled={enrollingCourses.has(course.id)}
                                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none flex items-center gap-2 transition-colors"
                                >
                                  {enrollingCourses.has(course.id) ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Plus className="h-4 w-4" />
                                  )}
                                  <span>Enroll</span>
                                </button>
                                <button
                                  className="px-3 py-1 border border-white/20 text-purple-200 hover:bg-white/10 rounded text-sm transition-colors"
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
                            <GraduationCap className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">No Available Courses</h3>
                            <p className="text-purple-200">
                              {availableSearchQuery || availableSemesterFilter !== 'all'
                                ? 'No available courses match your current filters.'
                                : "No courses available for enrollment at this time."}
                            </p>
                          </div>
                        </Card>
                      )}
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CoursesTab;