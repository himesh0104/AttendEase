import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { facultyService } from '../services/api';
import Toast from 'react-native-toast-message';

interface Class {
  id: string;
  name: string;
  code: string;
  schedule: string;
  room: string;
  totalStudents: number;
  attendanceRate: number;
}

interface Student {
  id: string;
  name: string;
  studentId: string;
  email: string;
  attendanceStatus: 'present' | 'absent' | 'late';
  lastAttendance: string;
}

interface AttendanceData {
  classId: string;
  className: string;
  date: string;
  students: Student[];
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
}

interface Analytics {
  totalClasses: number;
  totalStudents: number;
  averageAttendance: number;
  attendanceTrend: Array<{
    date: string;
    percentage: number;
  }>;
  topPerformingClasses: Array<{
    className: string;
    attendanceRate: number;
  }>;
}

interface FacultyContextType {
  profile: any;
  classes: Class[];
  attendance: AttendanceData[];
  analytics: Analytics | null;
  loading: boolean;
  error: string | null;
  selectedClass: string | null;
  setSelectedClass: (classId: string | null) => void;
  fetchProfile: () => Promise<void>;
  fetchClasses: () => Promise<void>;
  fetchAttendance: (classId?: string) => Promise<void>;
  fetchAnalytics: () => Promise<void>;
  markAttendance: (attendanceData: any) => Promise<void>;
  createAnnouncement: (announcementData: any) => Promise<void>;
  getLeaveRequests: () => Promise<any[]>;
  approveLeaveRequest: (requestId: string, status: string) => Promise<void>;
}

const FacultyContext = createContext<FacultyContextType | null>(null);

export const useFaculty = () => {
  const context = useContext(FacultyContext);
  if (!context) {
    throw new Error('useFaculty must be used within a FacultyProvider');
  }
  return context;
};

interface FacultyProviderProps {
  children: ReactNode;
}

export const FacultyProvider: React.FC<FacultyProviderProps> = ({ children }) => {
  const [profile, setProfile] = useState<any>(null);
  const [classes, setClasses] = useState<Class[]>([]);
  const [attendance, setAttendance] = useState<AttendanceData[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getProfile();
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

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getClasses();
      if (response.success) {
        setClasses(response.data);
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

  const fetchAttendance = async (classId?: string) => {
    try {
      setLoading(true);
      const response = await facultyService.getAttendance(classId);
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

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getAnalytics();
      if (response.success) {
        setAnalytics(response.data);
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

  const markAttendance = async (attendanceData: any) => {
    try {
      setLoading(true);
      const response = await facultyService.markAttendance(attendanceData);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Attendance marked successfully',
        });
        await fetchAttendance(selectedClass || undefined);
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

  const createAnnouncement = async (announcementData: any) => {
    try {
      setLoading(true);
      const response = await facultyService.createAnnouncement(announcementData);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Announcement created successfully',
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

  const getLeaveRequests = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getLeaveRequests();
      if (response.success) {
        return response.data;
      }
      return [];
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

  const approveLeaveRequest = async (requestId: string, status: string) => {
    try {
      setLoading(true);
      const response = await facultyService.approveLeaveRequest(requestId, status);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: `Leave request ${status} successfully`,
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

  const value: FacultyContextType = {
    profile,
    classes,
    attendance,
    analytics,
    loading,
    error,
    selectedClass,
    setSelectedClass,
    fetchProfile,
    fetchClasses,
    fetchAttendance,
    fetchAnalytics,
    markAttendance,
    createAnnouncement,
    getLeaveRequests,
    approveLeaveRequest
  };

  return (
    <FacultyContext.Provider value={value}>
      {children}
    </FacultyContext.Provider>
  );
}; 