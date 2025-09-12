import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { studentService } from '../services/api';
import Toast from 'react-native-toast-message';
import { useAuth } from './AuthContext';

interface Course {
  id: string;
  name: string;
  code: string;
  instructor: string;
  schedule: string;
  attendanceRate: number;
  totalClasses: number;
  attendedClasses: number;
}

interface AttendanceRecord {
  id: string;
  courseId: string;
  courseName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  time: string;
}

interface ScanRecord {
  id: string;
  courseId: string;
  courseName: string;
  date: string;
  time: string;
  status: 'success' | 'failed';
  message: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  priority: 'low' | 'medium' | 'high';
}

interface LeaveRequest {
  id: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

interface TodayClass {
  id: string;
  courseName: string;
  time: string;
  attendanceStatus: 'present' | 'absent' | 'not_marked';
}

interface StudentContextType {
  profile: any;
  courses: Course[];
  attendance: AttendanceRecord[];
  scanHistory: ScanRecord[];
  announcements: Announcement[];
  leaveRequests: LeaveRequest[];
  todayClasses: TodayClass[];
  upcomingClasses: any[];
  statistics: any;
  loading: boolean;
  error: string | null;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (profileData: any) => Promise<void>;
  fetchCourses: () => Promise<void>;
  fetchAllCourses: () => Promise<any[]>;
  requestEnrollment: (courseId: string) => Promise<void>;
  fetchAttendance: () => Promise<void>;
  fetchScanHistory: () => Promise<void>;
  markAttendance: (sessionId: string) => Promise<void>;
  exportScanHistory: (format?: string) => Promise<any>;
  getStatistics: () => Promise<void>;
  fetchAnnouncements: () => Promise<void>;
  bookmarkAnnouncement: (announcementId: string) => Promise<void>;
  unbookmarkAnnouncement: (announcementId: string) => Promise<void>;
  fetchLeaveRequests: () => Promise<void>;
  submitLeaveRequest: (leaveData: any) => Promise<void>;
  createLeaveRequest: (leaveRequestData: any) => Promise<void>;
  fetchTodayClasses: () => Promise<void>;
  fetchUpcomingClasses: () => Promise<void>;
  scanQRCode: (qrData: any) => Promise<void>;
  getAttendanceStats: () => any;
}

const StudentContext = createContext<StudentContextType | null>(null);

export const useStudent = () => {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
};

interface StudentProviderProps {
  children: ReactNode;
}

export const StudentProvider: React.FC<StudentProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [todayClasses, setTodayClasses] = useState<TodayClass[]>([]);
  const [upcomingClasses, setUpcomingClasses] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const isStudent = user?.role === 'STUDENT';
  const requireStudent = (): boolean => {
    if (!isStudent) {
      // Avoid spamming: show a concise message
      Toast.show({ type: 'info', text1: 'Faculty account', text2: 'Student features are hidden', visibilityTime: 1500 });
      return false;
    }
    return true;
  };

  const fetchProfile = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getProfile();
      if (response.success) {
        setProfile(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getCourses();
      if (response.success) {
        setCourses(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getAttendance();
      if (response.success) {
        setAttendance(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchScanHistory = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getScanHistory();
      if (response.success) {
        setScanHistory(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getAnnouncements();
      if (response.success) {
        setAnnouncements(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getLeaveRequests();
      if (response.success) {
        setLeaveRequests(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayClasses = async () => {
    try {
      setLoading(true);
      // This would be a mock implementation for now
      const mockTodayClasses: TodayClass[] = [
        {
          id: '1',
          courseName: 'Mathematics',
          time: '09:00 AM',
          attendanceStatus: 'present'
        },
        {
          id: '2',
          courseName: 'Physics',
          time: '11:00 AM',
          attendanceStatus: 'not_marked'
        }
      ];
      setTodayClasses(mockTodayClasses);
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const submitLeaveRequest = async (leaveData: any) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.submitLeaveRequest(leaveData);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Leave request submitted successfully',
        });
        await fetchLeaveRequests(); // Refresh the list
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const scanQRCode = async (qrData: any) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.scanQRCode(qrData);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Attendance marked successfully',
        });
        await fetchAttendance(); // Refresh attendance data
        await fetchScanHistory(); // Refresh scan history
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // New API methods from web app integration
  const updateProfile = async (profileData: any) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.updateProfile(profileData);
      if (response.success) {
        setProfile(response.data);
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Profile updated successfully',
        });
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCourses = async (): Promise<any[]> => {
    try {
      if (!requireStudent()) return [];
      setLoading(true);
      const response = await studentService.getAllCourses();
      return response.success ? response.data : [];
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  const requestEnrollment = async (courseId: string) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.requestEnrollment(courseId);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Enrollment request submitted successfully',
        });
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (sessionId: string) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.markAttendance(sessionId);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Attendance marked successfully',
        });
        await fetchAttendance();
        await fetchScanHistory();
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const exportScanHistory = async (format = 'csv') => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.exportScanHistory(format);
      return response;
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getStatistics = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getStatistics();
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const bookmarkAnnouncement = async (announcementId: string) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.bookmarkAnnouncement(announcementId);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Announcement bookmarked',
        });
        await fetchAnnouncements();
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const unbookmarkAnnouncement = async (announcementId: string) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.unbookmarkAnnouncement(announcementId);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Announcement unbookmarked',
        });
        await fetchAnnouncements();
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const createLeaveRequest = async (leaveRequestData: any) => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.createLeaveRequest(leaveRequestData);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Leave request created successfully',
        });
        await fetchLeaveRequests();
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUpcomingClasses = async () => {
    try {
      if (!requireStudent()) return;
      setLoading(true);
      const response = await studentService.getUpcomingClasses();
      if (response.success) {
        setUpcomingClasses(response.data);
      }
    } catch (error: any) {
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceStats = () => {
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(record => record.status === 'present').length;
    const absentClasses = attendance.filter(record => record.status === 'absent').length;
    const lateClasses = attendance.filter(record => record.status === 'late').length;
    
    const overallPercentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;
    
    return {
      overall: {
        total: totalClasses,
        present: presentClasses,
        absent: absentClasses,
        late: lateClasses,
        percentage: Math.round(overallPercentage)
      },
      byCourse: courses.map(course => {
        const courseAttendance = attendance.filter(record => record.courseId === course.id);
        const courseTotal = courseAttendance.length;
        const coursePresent = courseAttendance.filter(record => record.status === 'present').length;
        const coursePercentage = courseTotal > 0 ? (coursePresent / courseTotal) * 100 : 0;
        
        return {
          courseId: course.id,
          courseName: course.name,
          total: courseTotal,
          present: coursePresent,
          percentage: Math.round(coursePercentage)
        };
      })
    };
  };

  const value: StudentContextType = {
    profile,
    courses,
    attendance,
    scanHistory,
    announcements,
    leaveRequests,
    todayClasses,
    upcomingClasses,
    statistics,
    loading,
    error,
    selectedDate,
    setSelectedDate,
    // Profile methods
    fetchProfile,
    updateProfile,
    // Course methods
    fetchCourses,
    fetchAllCourses,
    requestEnrollment,
    // Attendance methods
    fetchAttendance,
    fetchScanHistory,
    markAttendance,
    exportScanHistory,
    getStatistics,
    // Announcement methods
    fetchAnnouncements,
    bookmarkAnnouncement,
    unbookmarkAnnouncement,
    // Leave request methods
    fetchLeaveRequests,
    submitLeaveRequest,
    createLeaveRequest,
    // Class methods
    fetchTodayClasses,
    fetchUpcomingClasses,
    // Legacy methods
    scanQRCode,
    getAttendanceStats
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
}; 