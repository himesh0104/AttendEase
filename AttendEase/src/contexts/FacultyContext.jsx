import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { facultyService, healthService } from '@/services/api';
import { useAuth } from './AuthContext';

const FacultyContext = createContext();

export const useFaculty = () => {
  const context = useContext(FacultyContext);
  if (!context) {
    throw new Error('useFaculty must be used within a FacultyProvider');
  }
  return context;
};

export const FacultyProvider = ({ children }) => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [createClassLoading, setCreateClassLoading] = useState(false);
  const [error, setError] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [defaulters, setDefaulters] = useState([]);
  const [defaultersLoading, setDefaultersLoading] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveRequestsLoading, setLeaveRequestsLoading] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [attendanceFilters, setAttendanceFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    classId: '',
    studentId: ''
  });
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [enrollmentRequestsLoading, setEnrollmentRequestsLoading] = useState(false);
  const [facultyProfile, setFacultyProfile] = useState(null);
  const [facultyProfileLoading, setFacultyProfileLoading] = useState(false);

  // Warm-up backend (mitigate cold start) – non-blocking
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await healthService.ping();
      } catch (e) {
        // proceed regardless
        console.warn('FacultyContext warm-up failed (non-blocking):', e?.message || e);
      }
      if (cancelled) return;
    })();
    return () => { cancelled = true; };
  }, []);

  const fetchClasses = useCallback(async () => {
    try {
      setClassesLoading(true);
      const response = await facultyService.getClasses();
      setClasses(response.data?.classes || response.classes || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setError(error.message);
    } finally {
      setClassesLoading(false);
    }
  }, []);

  const createClass = async (classData) => {
    try {
      setCreateClassLoading(true);
      const response = await facultyService.createClass(classData);
      if (response.success && response.class) {
        setClasses(prevClasses => [...prevClasses, response.class]);
        await fetchClasses(); // Refresh the classes list
      }
      return response;
    } catch (error) {
      console.error('Error creating class:', error);
      throw error;
    } finally {
      setCreateClassLoading(false);
    }
  };

  const updateClass = async (classId, classData) => {
    try {
      setClassesLoading(true);
      const response = await facultyService.updateClass(classId, classData);
      if (response.success && response.class) {
        setClasses(prevClasses => prevClasses.map(c => c.id === classId ? response.class : c));
      }
      return response;
    } catch (error) {
      console.error('Error updating class:', error);
      throw error;
    } finally {
      setClassesLoading(false);
    }
  };

  const generateQRCode = async (classId, duration) => {
    try {
      console.log('Generating QR code for class:', classId, 'with duration:', duration);
      const data = await facultyService.createQRSession({ classId, duration });
      console.log('QR code generated successfully:', data);
      return data;
    } catch (error) {
      console.error('Error generating QR code:', error);
      throw error;
    }
  };

  const deleteClass = async (classId) => {
    try {
      setClassesLoading(true);
      await facultyService.deleteClass(classId);
      setClasses(prevClasses => prevClasses.filter(c => c.id !== classId));
    } catch (error) {
      console.error('Error deleting class:', error);
      throw error;
    } finally {
      setClassesLoading(false);
    }
  };

  // Fetch attendance records
  const fetchAttendanceRecords = useCallback(async (filters) => {
    try {
      setAttendanceLoading(true);
      const data = await facultyService.getAttendanceRecords(filters);
      setAttendanceRecords(data.attendance || []);
    } catch (error) {
      console.error('Error fetching attendance records:', error);
      setError(error.message);
    } finally {
      setAttendanceLoading(false);
    }
  }, []);

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const data = await facultyService.getAnalytics();
      setAnalytics(data.analytics || null);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Fetch defaulters
  const fetchDefaulters = useCallback(async () => {
    try {
      setDefaultersLoading(true);
      const data = await facultyService.getDefaulters();
      setDefaulters(data.defaulters || []);
    } catch (error) {
      console.error('Error fetching defaulters:', error);
      throw error;
    } finally {
      setDefaultersLoading(false);
    }
  }, []);

  // Fetch announcements
  const fetchAnnouncements = useCallback(async () => {
    try {
      setAnnouncementsLoading(true);
      const data = await facultyService.getAnnouncements();
      setAnnouncements(data.announcements || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    } finally {
      setAnnouncementsLoading(false);
    }
  }, []);

  // Create announcement
  const createAnnouncement = async (announcementData) => {
    try {
      setAnnouncementsLoading(true);
      const data = await facultyService.createAnnouncement(announcementData);
      
      // Refresh the announcements list to ensure we get the latest data
      await fetchAnnouncements();
      
      return data;
    } catch (error) {
      console.error('Error creating announcement:', error);
      throw error;
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  // Delete announcement
  const deleteAnnouncement = async (id) => {
    try {
      setAnnouncementsLoading(true);
      await facultyService.deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(announcement => announcement.id !== id));
    } catch (error) {
      console.error('Error deleting announcement:', error);
      throw error;
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  // Fetch leave requests
  const fetchLeaveRequests = useCallback(async () => {
    try {
      setLeaveRequestsLoading(true);
      const data = await facultyService.getLeaveRequests();
      // Support both { leaveRequests } and { data: { leaveRequests } }
      const requests = data.leaveRequests || data.data?.leaveRequests || [];
      setLeaveRequests(requests);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      throw error;
    } finally {
      setLeaveRequestsLoading(false);
    }
  }, []);

  // Notify a single defaulter
  const notifyDefaulter = async (studentId, classId) => {
    try {
      setClassesLoading(true);
      await facultyService.notifyDefaulter(studentId, classId);
    } catch (error) {
      console.error('Error notifying defaulter:', error);
      throw error;
    } finally {
      setClassesLoading(false);
    }
  };

  // Notify all defaulters
  const notifyAllDefaulters = async () => {
    try {
      setClassesLoading(true);
      await facultyService.notifyAllDefaulters();
    } catch (error) {
      console.error('Error notifying all defaulters:', error);
      throw error;
    } finally {
      setClassesLoading(false);
    }
  };

  // Create leave request
  const createLeaveRequest = async (leaveRequestData) => {
    try {
      setLeaveRequestsLoading(true);
      const data = await facultyService.createLeaveRequest(leaveRequestData);
      setLeaveRequests(prev => [...prev, data.leaveRequest]);
      return data;
    } catch (error) {
      console.error('Error creating leave request:', error);
      throw error;
    } finally {
      setLeaveRequestsLoading(false);
    }
  };

  // Delete leave request
  const deleteLeaveRequest = async (leaveRequestId) => {
    try {
      setLeaveRequestsLoading(true);
      await facultyService.deleteLeaveRequest(leaveRequestId);
      setLeaveRequests(prev => prev.filter(lr => lr.id !== leaveRequestId));
    } catch (error) {
      console.error('Error deleting leave request:', error);
      throw error;
    } finally {
      setLeaveRequestsLoading(false);
    }
  };

  // Update leave request
  const updateLeaveRequest = async (leaveRequestId, status) => {
    try {
      setLeaveRequestsLoading(true);
      // Send only the status string, not an object
      const data = await facultyService.updateLeaveRequest(leaveRequestId, status);
      setLeaveRequests(prev => prev.map(lr => lr.id === leaveRequestId ? data.leaveRequest : lr));
      return data;
    } catch (error) {
      console.error('Error updating leave request:', error);
      throw error;
    } finally {
      setLeaveRequestsLoading(false);
    }
  };

  // Add useEffect to fetch leave requests when component mounts
  useEffect(() => {
    if (user?.id) {
      fetchLeaveRequests();
    }
  }, [user]);

  // Enrollment Requests
  const fetchEnrollmentRequests = useCallback(async () => {
    try {
      setEnrollmentRequestsLoading(true);
      const response = await facultyService.getEnrollmentRequests();
      setEnrollmentRequests(response.requests || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setEnrollmentRequestsLoading(false);
    }
  }, []);

  const approveEnrollmentRequest = async (requestId) => {
    await facultyService.approveEnrollmentRequest(requestId);
    await fetchEnrollmentRequests();
  };

  const rejectEnrollmentRequest = async (requestId) => {
    await facultyService.rejectEnrollmentRequest(requestId);
    await fetchEnrollmentRequests();
  };

  const exportAttendance = async (filters) => {
    try {
      const data = await facultyService.exportAttendance(filters);
      return data;
    } catch (error) {
      console.error('Error exporting attendance:', error);
      throw error;
    }
  };

  const fetchFacultyProfile = useCallback(async () => {
    try {
      setFacultyProfileLoading(true);
      const response = await facultyService.getProfile();
      setFacultyProfile(response.data?.faculty || response.faculty || null);
    } catch (error) {
      console.error('Error fetching faculty profile:', error);
      setFacultyProfile(null);
    } finally {
      setFacultyProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchFacultyProfile();
  }, [user, fetchFacultyProfile]);

  useEffect(() => {
    if (user?.id) {
      fetchClasses();
      fetchAttendanceRecords(attendanceFilters);
    }
  }, [user, fetchClasses, fetchAttendanceRecords, attendanceFilters]);

  // Separate useEffect for announcements
  useEffect(() => {
    if (user?.id) {
      fetchAnnouncements();
    }
  }, [user, fetchAnnouncements]);

  const value = {
    classes,
    classesLoading,
    createClassLoading,
    error,
    attendanceRecords,
    attendanceLoading,
    defaulters,
    defaultersLoading,
    announcements,
    announcementsLoading,
    leaveRequests,
    leaveRequestsLoading,
    analytics,
    analyticsLoading,
    attendanceFilters,
    setAttendanceFilters,
    fetchClasses,
    createClass,
    updateClass,
    deleteClass,
    generateQRCode,
    fetchAttendanceRecords,
    exportAttendance,
    fetchAnalytics,
    fetchDefaulters,
    fetchAnnouncements,
    createAnnouncement,
    deleteAnnouncement,
    fetchLeaveRequests,
    notifyDefaulter,
    notifyAllDefaulters,
    createLeaveRequest,
    deleteLeaveRequest,
    updateLeaveRequest,
    enrollmentRequests,
    enrollmentRequestsLoading,
    fetchEnrollmentRequests,
    approveEnrollmentRequest,
    rejectEnrollmentRequest,
    facultyProfile,
    setFacultyProfile,
    facultyProfileLoading,
    fetchFacultyProfile,
  };

  return (
    <FacultyContext.Provider value={value}>
      {children}
    </FacultyContext.Provider>
  );
}; 