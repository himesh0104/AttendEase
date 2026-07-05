import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { studentService } from '../services/api';
import { toast } from 'react-hot-toast';

const StudentContext = createContext();

export const useStudent = () => {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
};

export const StudentProvider = ({ children }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [scanHistory, setScanHistory] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [announcements, setAnnouncements] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [todayClasses, setTodayClasses] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [leaveRequestsLoading, setLeaveRequestsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Helper function for error handling
  const handleError = (error, operation) => {
    console.error(`[StudentContext] ${operation} error:`, error);
    setError(error.message);
    toast.error(`Failed to ${operation.toLowerCase()}`);
  };

  // Fetch student profile
  const fetchProfile = useCallback(async () => {
    try {
      console.log('[StudentContext] Fetching profile...');
      const response = await studentService.getProfile();
      console.log('[StudentContext] Profile fetched successfully:', response);
      if (response.success) {
        setProfile(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch profile');
      }
      return response;
    } catch (error) {
      handleError(error, 'fetch profile');
      throw error;
    }
  }, []);

  // Fetch student courses
  const fetchCourses = useCallback(async () => {
    try {
      console.log('[StudentContext] Fetching courses...');
      const response = await studentService.getCourses();
      console.log('[StudentContext] Courses fetched successfully:', response);
      if (response.success) {
        setCourses(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch courses');
      }
      return response;
    } catch (error) {
      handleError(error, 'fetch courses');
      throw error;
    }
  }, []);

  // Fetch attendance records
  const fetchAttendance = useCallback(async () => {
    try {
      console.log('[StudentContext] Fetching attendance records...');
      const response = await studentService.getAttendance();
      console.log('[StudentContext] Attendance records fetched successfully:', response);
      if (response.success) {
        setAttendance(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch attendance records');
      }
      return response;
    } catch (error) {
      handleError(error, 'fetch attendance records');
      throw error;
    }
  }, []);

  // Fetch scan history
  const fetchScanHistory = useCallback(async () => {
    try {
      console.log('[StudentContext] Fetching scan history...');
      const response = await studentService.getScanHistory();
      console.log('[StudentContext] Scan history fetched successfully:', response);
      if (response.success) {
        setScanHistory(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch scan history');
      }
      return response;
    } catch (error) {
      handleError(error, 'fetch scan history');
      throw error;
    }
  }, []);

  // Fetch announcements
  const fetchAnnouncements = useCallback(async () => {
    setAnnouncementsLoading(true);
    try {
      const response = await studentService.getAnnouncements();
      if (response.success) {
        setAnnouncements(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch announcements');
      }
    } catch (error) {
      handleError(error, 'fetch announcements');
    } finally {
      setAnnouncementsLoading(false);
    }
  }, []);

  // Fetch leave requests
  const fetchLeaveRequests = useCallback(async () => {
    setLeaveRequestsLoading(true);
    try {
      const response = await studentService.getLeaveRequests();
      if (response.success) {
        setLeaveRequests(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch leave requests');
      }
    } catch (error) {
      handleError(error, 'fetch leave requests');
    } finally {
      setLeaveRequestsLoading(false);
    }
  }, []);

  // Fetch today's scheduled classes
  const fetchTodayClasses = useCallback(async () => {
    try {
      const response = await studentService.getTodayClasses();
      if (response.success) {
        setTodayClasses(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch today\'s classes');
      }
    } catch (error) {
      handleError(error, 'fetch today\'s classes');
    }
  }, []);

  // Fetch upcoming scheduled classes
  const fetchUpcomingClasses = useCallback(async () => {
    try {
      const response = await studentService.getUpcomingClasses();
      if (response.success) {
        setUpcomingClasses(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch upcoming classes');
      }
    } catch (error) {
      handleError(error, 'fetch upcoming classes');
    }
  }, []);

  // Create leave request
  const createLeaveRequest = useCallback(async (leaveRequestData) => {
    try {
      const response = await studentService.createLeaveRequest(leaveRequestData);
      if (response.success) {
        toast.success('Leave request submitted successfully');
        fetchLeaveRequests(); // Refresh the list
      } else {
        throw new Error(response.message || 'Failed to submit leave request');
      }
      return response;
    } catch (error) {
      handleError(error, 'submit leave request');
      throw error;
    }
  }, [fetchLeaveRequests]);

  // Fetch all available courses
  const fetchAllCourses = useCallback(async () => {
    try {
      const response = await studentService.getAllCourses();
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch all courses');
      }
    } catch (error) {
      handleError(error, 'fetch all courses');
      throw error;
    }
  }, []);

  // Request enrollment in a course
const requestEnrollment = useCallback(async (courseId) => {
  console.log('[StudentContext] Requesting enrollment for courseId:', courseId); // Debug log
  try {
    const response = await studentService.requestEnrollment(courseId);
    console.log('[StudentContext] Enrollment response:', response); // Log the response
    if (response.success) {
      if (response.message && response.message.includes('pending')) {
        toast('Enrollment request is already pending for this course.');
      } else {
        toast('Enrollment request submitted successfully!');
      }
    }
    return response;
  } catch (error) {
    console.error('[StudentContext] Enrollment request error:', error); // Log the error
    if (error.message && error.message.includes('Enrollment request already pending')) {
      toast('Enrollment request is already pending for this course.');
    } else {
      handleError(error, 'request enrollment');
    }
    throw error; // Re-throw to propagate the error to the component
  }
}, []);

  // Fetch statistics
  const fetchStatistics = useCallback(async () => {
    try {
      console.log('[StudentContext] Fetching statistics...');
      const response = await studentService.getStatistics();
      console.log('[StudentContext] Statistics fetched successfully:', response);
      if (response.success) {
        setStatistics(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch statistics');
      }
      return response;
    } catch (error) {
      handleError(error, 'fetch statistics');
      throw error;
    }
  }, []);

  // Get attendance statistics for components
  const getAttendanceStats = useCallback(() => {
    const courseWiseAttendance = {};
    
    // Calculate attendance for each course
    courses.forEach(course => {
      const courseAttendance = attendance.filter(a => a.courseId === course.id);
      const total = courseAttendance.length;
      const attended = courseAttendance.filter(a => a.status === 'PRESENT').length;
      // If no classes have been created yet (total = 0), show 100% attendance
      const percentage = total === 0 ? 100 : total > 0 ? Math.round((attended / total) * 100) : 0;
      
      const neededForSafety = Math.max(0, Math.ceil(3 * total - 4 * attended));
      const canMiss = Math.max(0, Math.floor((4 * attended / 3) - total));

      courseWiseAttendance[course.code] = {
        total,
        attended,
        absent: total - attended,
        percentage,
        neededForSafety,
        canMiss
      };
    });

    // Calculate overall statistics
    const overallAttendance = attendance.filter(a => a.status === 'PRESENT').length;
    const totalClasses = attendance.length;
    // If no classes have been created yet (totalClasses = 0), show 100% attendance
    const overallPercentage = totalClasses === 0 ? 100 : totalClasses > 0 ? Math.round((overallAttendance / totalClasses) * 100) : 0;

    const overallNeededForSafety = Math.max(0, Math.ceil(3 * totalClasses - 4 * overallAttendance));
    const overallCanMiss = Math.max(0, Math.floor((4 * overallAttendance / 3) - totalClasses));

    return {
      courseWiseAttendance,
      overall: {
        total: totalClasses,
        attended: overallAttendance,
        absent: totalClasses - overallAttendance,
        percentage: overallPercentage,
        neededForSafety: overallNeededForSafety,
        canMiss: overallCanMiss
      }
    };
  }, [courses, attendance]);

  // Get today's classes with attendance status
  const getTodayClasses = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance.filter(a => 
      a.date && a.date.split('T')[0] === today
    );

    return courses.map(course => {
      const courseAttendance = todayAttendance.find(a => a.courseId === course.id);
      return {
        ...course,
        attendanceStatus: courseAttendance ? courseAttendance.status.toLowerCase() : 'not_marked',
        isActive: false // This would be determined by QR session status
      };
    });
  }, [courses, attendance]);

  // Export scan history
  const exportScanHistory = async (format = 'csv') => {
    try {
      const response = await studentService.exportScanHistory(format);
      return response;
    } catch (error) {
      handleError(error, 'export scan history');
      throw error;
    }
  };

  // Update student profile
  const updateProfile = async (profileData) => {
    try {
      const response = await studentService.updateProfile(profileData);
      if (response.success) {
        setProfile(response.data);
        toast.success('Profile updated successfully');
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }
      return response;
    } catch (error) {
      handleError(error, 'update profile');
      throw error;
    }
  };

  // Mark attendance (for QR scanner)
  const markAttendance = async (sessionId) => {
    try {
      const response = await studentService.markAttendance(sessionId);
      if (response.success) {
        toast.success('Attendance marked successfully!');
        // Refresh attendance data
        await fetchAttendance();
        await fetchStatistics();
      } else {
        throw new Error(response.message || 'Failed to mark attendance');
      }
      return response;
    } catch (error) {
      handleError(error, 'mark attendance');
      throw error;
    }
  };

  // Initial data loading
  useEffect(() => {
    const loadData = async () => {
      if (user?.role === 'STUDENT') {
        console.log('[StudentContext] Starting initial data load for student:', user.id);
        setLoading(true);
        setError(null);
        
        try {
          // Load data sequentially to better track where issues occur
          console.log('[StudentContext] Fetching profile...');
          await fetchProfile();
          
          console.log('[StudentContext] Fetching courses...');
          await fetchCourses();
          
          console.log('[StudentContext] Fetching attendance...');
          await fetchAttendance();
          
          console.log('[StudentContext] Fetching scan history...');
          await fetchScanHistory();
          
          console.log('[StudentContext] Fetching today\'s classes...');
          await fetchTodayClasses();
          
          console.log('[StudentContext] Fetching upcoming classes...');
          await fetchUpcomingClasses();
          
          console.log('[StudentContext] Initial data load completed successfully');
        } catch (error) {
          console.error('[StudentContext] Error during initial data load:', error);
          setError(error.message);
        } finally {
          setLoading(false);
        }
      }
    };

    loadData();
  }, [user, fetchProfile, fetchCourses, fetchAttendance, fetchScanHistory, fetchTodayClasses, fetchUpcomingClasses]);

  const value = {
    profile,
    courses,
    attendance,
    scanHistory,
    statistics,
    announcements,
    leaveRequests,
    todayClasses,
    upcomingClasses,
    loading,
    error,
    selectedDate,
    announcementsLoading,
    leaveRequestsLoading,
    setSelectedDate,
    fetchProfile,
    fetchCourses,
    fetchAttendance,
    fetchScanHistory,
    fetchAllCourses,
    requestEnrollment,
    exportScanHistory,
    updateProfile,
    markAttendance,
    fetchAnnouncements,
    fetchLeaveRequests,
    fetchTodayClasses,
    fetchUpcomingClasses,
    createLeaveRequest,
    fetchStatistics,
    getAttendanceStats,
    getTodayClasses,
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
};

export default StudentProvider; 