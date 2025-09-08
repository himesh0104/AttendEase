import { useEffect, useState } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card } from '../ui/card';
import { Loader2, User, BookOpen, GraduationCap, Search, PlusCircle, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../ui/button';

const CoursesTab = () => {
  const { courses, loading, error, fetchAllCourses, requestEnrollment } = useStudent();
  const [allCourses, setAllCourses] = useState([]);
  const [enrollmentStatus, setEnrollmentStatus] = useState({});
  const [loadingRequest, setLoadingRequest] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const loadCourses = async () => {
      setFetching(true);
      try {
        const all = await fetchAllCourses();
        setAllCourses(all);
        const enrolledIds = new Set(courses.map(c => c.course?.id || c.id));
        const status = {};
        all.forEach(course => {
          if (enrolledIds.has(course.id)) {
            status[course.id] = 'ENROLLED';
          } else {
            status[course.id] = 'AVAILABLE'; // Set default status for available courses
          }
        });
        setEnrollmentStatus(status);
      } catch (err) {
        console.error("Error loading courses:", err); // Handle error appropriately
      } finally {
        setFetching(false);
      }
    };
    loadCourses();
  }, [fetchAllCourses, courses]);

  const handleRequest = async (courseId) => {
    // Prevent multiple requests for the same course if already loading or requested/enrolled
    if (loadingRequest === courseId || enrollmentStatus[courseId] !== 'AVAILABLE') {
      return;
    }

    setLoadingRequest(courseId);
    try {
      const response = await requestEnrollment(courseId);
      if (response.success) {
        setEnrollmentStatus(prev => ({ ...prev, [courseId]: 'REQUESTED' }));
      } else {
        setEnrollmentStatus(prev => ({ ...prev, [courseId]: 'AVAILABLE' })); // Handle unsuccessful request
      }
    } catch (err) {
      if (err.message && err.message.includes('Enrollment request already pending')) {
        setEnrollmentStatus(prev => ({ ...prev, [courseId]: 'REQUESTED' })); // Handle pending request
      } else {
        setEnrollmentStatus(prev => ({ ...prev, [courseId]: 'AVAILABLE' })); // Revert to available on other errors
      }
    } finally {
      setLoadingRequest(null);
    }
  };

  // Filter and search logic
  const filteredCourses = allCourses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(search.toLowerCase()) || course.code.toLowerCase().includes(search.toLowerCase());
    const status = enrollmentStatus[course.id] || 'AVAILABLE';
    if (filter === 'all') return matchesSearch;
    if (filter === 'enrolled') return status === 'ENROLLED' && matchesSearch;
    if (filter === 'available') return status === 'AVAILABLE' && matchesSearch;
    return matchesSearch;
  });

  if (loading || fetching) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-400 bg-gradient-to-br from-red-900/20 to-pink-900/20 border border-red-500/30 rounded-2xl">
        Error loading courses: {error}
      </div>
    );
  }

  if (!allCourses?.length) {
    return (
      <div className="p-6 text-purple-200 bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-white/10 rounded-2xl">
        No courses available.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl shadow-lg">
              <BookOpen className="h-7 w-7 text-white" />
            </div>
            Courses
          </h2>
          <p className="text-purple-300 mt-3 text-lg">
            Explore and enroll in available courses
          </p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-300" />
          <input
            type="text"
            placeholder="Search by course name, code, or instructor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/70 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400/50 backdrop-blur-sm hover:border-white/30 transition-all duration-200"
          />
        </div>
        <div className="flex gap-2 min-w-[180px]">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'all' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' : 'border-white/20 text-purple-200'}`}
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'enrolled' ? 'default' : 'outline'}
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'enrolled' ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : 'border-white/20 text-purple-200'}`}
            onClick={() => setFilter('enrolled')}
          >
            Enrolled
          </Button>
          <Button
            variant={filter === 'available' ? 'default' : 'outline'}
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'available' ? 'bg-gradient-to-r from-purple-400 to-blue-400 text-white' : 'border-white/20 text-purple-200'}`}
            onClick={() => setFilter('available')}
          >
            Available
          </Button>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const status = enrollmentStatus[course.id] || 'AVAILABLE';
          return (
            <Card key={course.id} className="bg-gradient-to-br from-purple-900/70 to-blue-900/70 border border-white/10 rounded-2xl shadow-xl p-6 flex flex-col gap-4 hover:scale-[1.01] transition-transform backdrop-blur-md">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="h-7 w-7 text-purple-400" />
                <span className="text-lg font-bold text-white">{course.name}</span>
                <span className="ml-auto px-3 py-1 rounded-full text-xs font-semibold border bg-white/10 border-white/20 text-purple-200">
                  {course.code}
                </span>
              </div>
              <div className="flex flex-col gap-2 text-sm text-purple-200">
                <div className="flex items-center gap-2">
                  <User  className="h-4 w-4 text-purple-300" />
                  <span>Faculty: {course.faculty?.name || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-purple-300" />
                  <span>Department: {course.department || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-purple-300" />
                  <span>Semester: {course.semester || 'N/A'}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                {status === 'ENROLLED' ? (
                  <span className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-200 border border-blue-400/30 animate-pulse">
                    <CheckCircle className="h-4 w-4" /> Enrolled
                  </span>
                ) : status === 'REQUESTED' ? (
                  <span className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-200 border border-yellow-400/30 animate-pulse">
                    <Clock className="h-4 w-4" /> Request Pending
                  </span>
                ) : (
                  <Button
                    onClick={() => handleRequest(course.id)}
                    disabled={loadingRequest === course.id}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 shadow-md hover:scale-105 transition-transform"
                  >
                    {loadingRequest === course.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <PlusCircle className="h-4 w-4" />
                    )}
                    {loadingRequest === course.id ? 'Requesting...' : 'Request Enrollment'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CoursesTab;