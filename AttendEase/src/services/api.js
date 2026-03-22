import axios from 'axios';
import { API_CONFIG } from '@/config/apiConfig';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true // Enable sending cookies with requests
});

// Add request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // All service calls use absolute paths relative to API_CONFIG.BASE_URL
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`, {
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`[API] Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    console.error('[API] Response error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('API endpoint not found. Please check the server configuration.');
    } else if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
      throw new Error('Session expired. Please login again.');
    }
    
    throw new Error(error.response?.data?.message || error.message || 'An error occurred');
  }
);

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      console.error('[AuthService] Login error:', error);
      throw error;
    }
  },

  signup: async (userData) => {
    try {
      const response = await api.post('/auth/signup', userData);
      return response.data;
    } catch (error) {
      console.error('[AuthService] Signup error:', error);
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('[AuthService] Get current user error:', error);
      throw error;
    }
  },

  logout: () => {
    // Clear all localStorage data
    localStorage.clear();
    return Promise.resolve();
  },

  refreshToken: async () => {
    try {
      const response = await api.post('/auth/refresh-token');
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      return response.data;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }
};

// Faculty Services
export const facultyService = {
  getProfile: () => api.get('/faculty/profile'),
  updateProfile: (data) => api.put('/faculty/profile', data),
  getClasses: () => api.get('/faculty/classes'),
  getClassDetails: (classId) => api.get(`/faculty/classes/${classId}`),
  createClass: (classData) => api.post('/faculty/classes', classData),
  updateClass: (classId, classData) => api.put(`/faculty/classes/${classId}`, classData),
  deleteClass: (classId) => api.delete(`/faculty/classes/${classId}`),
  getAttendance: (classId, date) => api.get(`/faculty/classes/${classId}/attendance`, { params: { date } }),
  getAttendanceRecords: async (filters) => {
    try {
      const response = await api.get('/faculty/classes/attendance', { params: filters });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching attendance records:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch attendance records');
    }
  },
  markAttendance: (classId, attendanceData) => api.post(`/faculty/classes/${classId}/attendance`, attendanceData),
  exportAttendance: async (filters) => {
    try {
      const response = await api.get('/faculty/attendance/export', { 
        params: filters,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error exporting attendance:', error);
      throw new Error(error.response?.data?.message || 'Failed to export attendance');
    }
  },
  getAnnouncements: async () => {
    try {
      const response = await api.get('/faculty/announcements');
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching announcements:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch announcements');
    }
  },
  createAnnouncement: async (announcementData) => {
    try {
      const response = await api.post('/faculty/announcements', announcementData);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error creating announcement:', error);
      throw new Error(error.response?.data?.message || 'Failed to create announcement');
    }
  },
  deleteAnnouncement: (id) => api.delete(`/faculty/announcements/${id}`),
  getAnalytics: () => api.get('/faculty/analytics'),
  getDefaulters: () => api.get('/faculty/defaulters'),
  getLeaveRequests: () => api.get('/faculty/leave-requests'),
  updateLeaveRequest: (requestId, status) =>
    api.put(`/faculty/leave-requests/${requestId}`, { status }).then(res => res.data),
  createLeaveRequest: (leaveRequestData) => api.post('/faculty/leave-requests', leaveRequestData),
  deleteLeaveRequest: (requestId) => api.delete(`/faculty/leave-requests/${requestId}`),
  notifyDefaulter: (studentId, classId) => api.post('/faculty/notify-defaulter', { studentId, classId }),
  notifyAllDefaulters: () => api.post('/faculty/notify-all-defaulters'),
  createQRSession: async (sessionData) => {
    try {
      const response = await api.post('/faculty/qr-session', sessionData);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error creating QR session:', error);
      throw new Error(error.response?.data?.message || 'Failed to create QR session');
    }
  },
  scheduleClass: async (scheduleData) => {
    try {
      const response = await api.post('/faculty/schedule-class', scheduleData);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error scheduling class:', error);
      throw new Error(error.response?.data?.message || 'Failed to schedule class');
    }
  },
  getEnrollmentRequests: async () => {
    try {
      const response = await api.get('/faculty/enroll-requests');
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching enrollment requests:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch enrollment requests');
    }
  },
  getClassHistory: async (params) => {
    try {
      const response = await api.get('/faculty/class-history', { params });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching class history:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch class history');
    }
  },
  exportClassHistory: async (params) => {
    try {
      const response = await api.get('/faculty/class-history/export', { 
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error exporting class history:', error);
      throw new Error(error.response?.data?.message || 'Failed to export class history');
    }
  },
  getStudentsForClass: async (classId) => {
    try {
      const response = await api.get(`/faculty/classes/${classId}/students`);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching students for class:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch students for class');
    }
  },
  getStudentAttendance: async (classId, studentId, params) => {
    try {
      const response = await api.get(`/faculty/classes/${classId}/students/${studentId}/attendance`, { params });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching student attendance:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch student attendance');
    }
  },
  exportStudentAttendance: async (classId, studentId, params) => {
    try {
      const response = await api.get(`/faculty/classes/${classId}/students/${studentId}/attendance/export`, { 
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error exporting student attendance:', error);
      throw new Error(error.response?.data?.message || 'Failed to export student attendance');
    }
  },
  approveEnrollmentRequest: async (requestId) => {
    try {
      const response = await api.post(`/faculty/enroll-requests/${requestId}/approve`);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error approving enrollment request:', error);
      throw new Error(error.response?.data?.message || 'Failed to approve enrollment request');
    }
  },
  rejectEnrollmentRequest: async (requestId) => {
    try {
      const response = await api.post(`/faculty/enroll-requests/${requestId}/reject`);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error rejecting enrollment request:', error);
      throw new Error(error.response?.data?.message || 'Failed to reject enrollment request');
    }
  },
  getScheduledClasses: async () => {
    try {
      const response = await api.get('/faculty/scheduled-classes');
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error fetching scheduled classes:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch scheduled classes');
    }
  },
  deleteScheduledClass: async (id) => {
    try {
      const response = await api.delete(`/faculty/scheduled-classes/${id}`);
      return response.data;
    } catch (error) {
      console.error('[facultyService] Error deleting scheduled class:', error);
      throw new Error(error.response?.data?.message || 'Failed to delete scheduled class');
    }
  },
  changePassword: (data) => api.put('/faculty/change-password', data)
};

// Student Services
export const studentService = {
  // Get student profile
  getProfile: async () => {
    try {
      const response = await api.get('/student/profile');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching profile:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch profile');
    }
  },

  // Update student profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/student/profile', { student: profileData });
      return response.data;
    } catch (error) {
      console.error('[studentService] Error updating profile:', error);
      throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
  },

  // Get student courses
  getCourses: async () => {
    try {
      const response = await api.get('/student/courses');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching courses:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch courses');
    }
  },

  // Get attendance records
  getAttendance: async () => {
    try {
      const response = await api.get('/student/attendance');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching attendance:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch attendance records');
    }
  },

  // Get scan history
  getScanHistory: async () => {
    try {
      const response = await api.get('/student/scan-history');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching scan history:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch scan history');
    }
  },

  // Get attendance statistics
  getStatistics: async () => {
    try {
      const response = await api.get('/student/statistics');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching statistics:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch attendance statistics');
    }
  },

  // Export scan history
  exportScanHistory: async (format = 'csv') => {
    try {
      const response = await api.get(`/student/scan-history/export?format=${format}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('[studentService] Error exporting scan history:', error);
      throw new Error(error.response?.data?.message || 'Failed to export scan history');
    }
  },

  // Mark attendance
  markAttendance: async (sessionId) => {
    try {
      console.log('[API] Marking attendance for session:', sessionId);
      const response = await api.post('/student/scan-qr', { sessionId });
      console.log('[API] Attendance marked successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('[API] Error marking attendance:', error);
      console.error('[API] Error response:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Failed to mark attendance');
    }
  },

  // Submit leave request
  submitLeaveRequest: async (data) => {
    try {
      const response = await api.post('/student/leave-requests', data);
      return response.data;
    } catch (error) {
      console.error('[studentService] Error submitting leave request:', error);
      throw new Error(error.response?.data?.message || 'Failed to submit leave request');
    }
  },

  // Get all available courses
  getAllCourses: async () => {
    try {
      const response = await api.get('/student/all-courses');
      return response.data;
    } catch (error) {
      console.error('[studentService] Error fetching all courses:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch all courses');
    }
  },

  // Request enrollment in a course
  requestEnrollment: async (courseId) => {
    try {
      const response = await api.post('/student/enroll', { courseId });
      return response.data;
    } catch (error) {
      console.error('[studentService] Error requesting enrollment:', error);
      throw new Error(error.response?.data?.message || 'Failed to request enrollment');
    }
  },

  // Get announcements for student
  getAnnouncements: async () => {
    try {
      const response = await api.get('/student/announcements');
      return response.data;
    } catch (error) {
      console.error('[studentService] Get announcements error:', error);
      throw error;
    }
  },

  // Get leave requests for student
  getLeaveRequests: async () => {
    try {
      const response = await api.get('/student/leave-requests');
      return response.data;
    } catch (error) {
      console.error('[studentService] Get leave requests error:', error);
      throw error;
    }
  },

  // Create a new leave request
  createLeaveRequest: async (leaveRequestData) => {
    try {
      const response = await api.post('/student/leave-requests', leaveRequestData);
      return response.data;
    } catch (error) {
      console.error('[studentService] Create leave request error:', error);
      throw error;
    }
  },

  // Get today's scheduled classes
  getTodayClasses: async () => {
    try {
      const response = await api.get('/student/today-classes');
      return response.data;
    } catch (error) {
      console.error('[studentService] Get today classes error:', error);
      throw error;
    }
  },

  // Get upcoming scheduled classes
  getUpcomingClasses: async () => {
    try {
      const response = await api.get('/student/upcoming-classes');
      return response.data;
    } catch (error) {
      console.error('[studentService] Get upcoming classes error:', error);
      throw error;
    }
  },

  // Bookmark an announcement
  bookmarkAnnouncement: async (announcementId) => {
    try {
      const response = await api.post(`/student/announcements/${announcementId}/bookmark`);
      return response.data;
    } catch (error) {
      console.error('[studentService] Error bookmarking announcement:', error);
      throw error;
    }
  },

  // Unbookmark an announcement
  unbookmarkAnnouncement: async (announcementId) => {
    try {
      const response = await api.delete(`/student/announcements/${announcementId}/bookmark`);
      return response.data;
    } catch (error) {
      console.error('[studentService] Error unbookmarking announcement:', error);
      throw error;
    }
  }
};

// Admin Services
export const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getFacultyList: () => api.get('/admin/faculty'),
  getStudentList: () => api.get('/admin/students'),
  createFaculty: (facultyData) => api.post('/admin/faculty', facultyData),
  updateFaculty: (facultyId, facultyData) => api.put(`/admin/faculty/${facultyId}`, facultyData),
  deleteFaculty: (facultyId) => api.delete(`/admin/faculty/${facultyId}`),
  createStudent: (studentData) => api.post('/admin/students', studentData),
  updateStudent: (studentId, studentData) => api.put(`/admin/students/${studentId}`, studentData),
  deleteStudent: (studentId) => api.delete(`/admin/students/${studentId}`)
};

// AI Services
export const aiService = {
  chat: (message) => api.post('/ai/chat', { message }),
  copilot: (courseId) => api.get('/ai/copilot', { params: courseId ? { courseId } : {} }),
  insights: (courseId) => api.get('/ai/insights', { params: courseId ? { courseId } : {} }),
  predictions: (courseId) => api.get('/ai/predictions', { params: courseId ? { courseId } : {} }),
  recommendations: (courseId) => api.get('/ai/recommendations', { params: courseId ? { courseId } : {} }),
  report: (type = 'weekly') => api.post('/ai/report', { type }),
  search: (query) => api.post('/ai/search', { query }),
  simulate: (classesToAttend, totalUpcoming, courseId) =>
    api.post('/ai/simulate', { classesToAttend, totalUpcoming, courseId }),
  simulateBatch: (courseId) => api.post('/ai/simulate/batch', { courseId }),
  classesNeeded: (targetPct = 75, courseId) =>
    api.post('/ai/classes-needed', { targetPct, courseId }),
  getMemory: () => api.get('/ai/memory'),
  clearMemory: () => api.delete('/ai/memory'),
};

// Health Service
export const healthService = {
  ping: async () => {
    const response = await api.get('/health');
    return response.data;
  }
};

export default api;