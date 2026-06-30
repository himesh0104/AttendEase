import api from './client';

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
