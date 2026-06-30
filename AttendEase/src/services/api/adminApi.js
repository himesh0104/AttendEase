import api from './client';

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
