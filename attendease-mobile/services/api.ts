import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base API configuration
const API_BASE_URL = 'http://10.197.34.198:5000/api'; // Backend URL - using local IP for mobile

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('token');
      // You might want to redirect to login here
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  login: async (email: string, password: string) => {
    try {
      console.log('Mobile login request:', { email, password: '[REDACTED]' });
      const response = await api.post('/auth/login', { email, password });
      console.log('Mobile login response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Mobile login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        throw new Error('Cannot connect to server. Please check your internet connection and try again.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      throw new Error(error.message || 'Login failed');
    }
  },

  signup: async (userData: any) => {
    try {
      console.log('Mobile signup request:', { ...userData, password: '[REDACTED]' });
      const response = await api.post('/auth/signup', userData);
      console.log('Mobile signup response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Mobile signup error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        throw new Error('Cannot connect to server. Please check your internet connection and try again.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      throw new Error(error.message || 'Signup failed. Please try again.');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get user data');
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem('token');
      return { success: true };
    } catch (error) {
      throw new Error('Logout failed');
    }
  },
};

// Student Service - Complete API integration from web app
export const studentService = {
  // Get student profile
  getProfile: async () => {
    try {
      const response = await api.get('/student/profile');
      console.log('[API] Student profile response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student profile error:', error);
      throw error;
    }
  },

  // Update student profile
  updateProfile: async (profileData: any) => {
    try {
      const response = await api.put('/student/profile', profileData);
      console.log('[API] Update profile response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Update profile error:', error);
      throw error;
    }
  },

  // Get student courses
  getCourses: async () => {
    try {
      const response = await api.get('/student/courses');
      console.log('[API] Student courses response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student courses error:', error);
      throw error;
    }
  },

  // Get attendance records
  getAttendance: async () => {
    try {
      const response = await api.get('/student/attendance');
      console.log('[API] Student attendance response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student attendance error:', error);
      throw error;
    }
  },

  // Get scan history
  getScanHistory: async () => {
    try {
      const response = await api.get('/student/scan-history');
      console.log('[API] Scan history response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Scan history error:', error);
      throw error;
    }
  },

  // Get attendance statistics
  getStatistics: async () => {
    try {
      const response = await api.get('/student/statistics');
      console.log('[API] Student statistics response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student statistics error:', error);
      throw error;
    }
  },

  // Export scan history
  exportScanHistory: async (format = 'csv') => {
    try {
      const response = await api.get(`/student/scan-history/export?format=${format}`, {
        responseType: 'blob'
      });
      console.log('[API] Export scan history response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Export scan history error:', error);
      throw error;
    }
  },

  // Mark attendance (using scan-qr endpoint)
  markAttendance: async (sessionId: string) => {
    try {
      const response = await api.post('/student/scan-qr', { sessionId });
      console.log('[API] Mark attendance response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Mark attendance error:', error);
      if (error.response?.status === 400) {
        throw new Error(error.response.data.message || 'Invalid QR code or session expired');
      }
      throw error;
    }
  },

  // Submit leave request
  submitLeaveRequest: async (data: any) => {
    try {
      const response = await api.post('/student/leave-requests', data);
      console.log('[API] Submit leave request response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Submit leave request error:', error);
      throw error;
    }
  },

  // Get all available courses
  getAllCourses: async () => {
    try {
      const response = await api.get('/student/all-courses');
      console.log('[API] All courses response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] All courses error:', error);
      throw error;
    }
  },

  // Request enrollment in a course
  requestEnrollment: async (courseId: string) => {
    try {
      const response = await api.post('/student/enroll', { courseId });
      console.log('[API] Request enrollment response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Request enrollment error:', error);
      throw error;
    }
  },

  // Get announcements for student
  getAnnouncements: async () => {
    try {
      const response = await api.get('/student/announcements');
      console.log('[API] Student announcements response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student announcements error:', error);
      throw error;
    }
  },

  // Get leave requests for student
  getLeaveRequests: async () => {
    try {
      const response = await api.get('/student/leave-requests');
      console.log('[API] Student leave requests response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Student leave requests error:', error);
      throw error;
    }
  },

  // Create a new leave request
  createLeaveRequest: async (leaveRequestData: any) => {
    try {
      const response = await api.post('/student/leave-requests', leaveRequestData);
      console.log('[API] Create leave request response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Create leave request error:', error);
      throw error;
    }
  },

  // Get today's scheduled classes
  getTodayClasses: async () => {
    try {
      const response = await api.get('/student/today-classes');
      console.log('[API] Today classes response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Today classes error:', error);
      throw error;
    }
  },

  // Get upcoming scheduled classes
  getUpcomingClasses: async () => {
    try {
      const response = await api.get('/student/upcoming-classes');
      console.log('[API] Upcoming classes response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Upcoming classes error:', error);
      throw error;
    }
  },

  // Bookmark an announcement
  bookmarkAnnouncement: async (announcementId: string) => {
    try {
      const response = await api.post(`/student/announcements/${announcementId}/bookmark`);
      console.log('[API] Bookmark announcement response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Bookmark announcement error:', error);
      throw error;
    }
  },

  // Unbookmark an announcement
  unbookmarkAnnouncement: async (announcementId: string) => {
    try {
      const response = await api.delete(`/student/announcements/${announcementId}/bookmark`);
      console.log('[API] Unbookmark announcement response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Unbookmark announcement error:', error);
      throw error;
    }
  },

  // Legacy method for QR scanning (keeping for backward compatibility)
  scanQRCode: async (qrData: any) => {
    try {
      const response = await api.post('/student/scan-qr', qrData);
      console.log('[API] QR scan response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] QR scan error:', error);
      throw error;
    }
  },
};

// Faculty Service
export const facultyService = {
  getProfile: async () => {
    try {
      const response = await api.get('/faculty/profile');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get profile');
    }
  },

  getClasses: async () => {
    try {
      const response = await api.get('/faculty/classes');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get classes');
    }
  },

  getAttendance: async (classId?: string) => {
    try {
      const url = classId ? `/faculty/attendance/${classId}` : '/faculty/attendance';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get attendance');
    }
  },

  markAttendance: async (attendanceData: any) => {
    try {
      const response = await api.post('/faculty/mark-attendance', attendanceData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to mark attendance');
    }
  },

  getAnalytics: async () => {
    try {
      const response = await api.get('/faculty/analytics');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get analytics');
    }
  },

  createAnnouncement: async (announcementData: any) => {
    try {
      const response = await api.post('/faculty/announcements', announcementData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create announcement');
    }
  },

  getLeaveRequests: async () => {
    try {
      const response = await api.get('/faculty/leave-requests');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get leave requests');
    }
  },

  approveLeaveRequest: async (requestId: string, status: string) => {
    try {
      const response = await api.put(`/faculty/leave-requests/${requestId}`, { status });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update leave request');
    }
  },
};

// Admin Service
export const adminService = {
  getUsers: async () => {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get users');
    }
  },

  createUser: async (userData: any) => {
    try {
      const response = await api.post('/admin/users', userData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create user');
    }
  },

  updateUser: async (userId: string, userData: any) => {
    try {
      const response = await api.put(`/admin/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update user');
    }
  },

  deleteUser: async (userId: string) => {
    try {
      const response = await api.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete user');
    }
  },

  getDepartments: async () => {
    try {
      const response = await api.get('/admin/departments');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get departments');
    }
  },

  getAnalytics: async () => {
    try {
      const response = await api.get('/admin/analytics');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get analytics');
    }
  },
};

export default api; 