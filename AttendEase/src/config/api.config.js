const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      SIGNUP: '/auth/signup',
      REFRESH_TOKEN: '/auth/refresh-token',
      LOGOUT: '/auth/logout',
    },
    STUDENT: {
      PROFILE: '/student/profile',
      CLASSES: '/student/classes',
      ATTENDANCE: '/student/attendance',
      LEAVE_REQUESTS: '/student/leave-requests',
    },
    FACULTY: {
      PROFILE: '/faculty/profile',
      CLASSES: '/faculty/classes',
      QR_CODES: '/faculty/qr-codes',
      ATTENDANCE: '/faculty/attendance',
      ANNOUNCEMENTS: '/faculty/announcements',
    },
    ADMIN: {
      DASHBOARD: '/admin/dashboard',
      USERS: '/admin/users',
      DEPARTMENTS: '/admin/departments',
      REPORTS: '/admin/reports',
    },
  },
  HEADERS: {
    'Content-Type': 'application/json',
  },
};

export default API_CONFIG; 