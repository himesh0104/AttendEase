import api from './client';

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
  getScanHistory: async (page = 1, limit = 20) => {
    try {
      const response = await api.get(`/student/scan-history?page=${page}&limit=${limit}`);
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
