const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const facultyController = require('../controllers/facultyController');
const authMiddleware = require('../middleware/authMiddleware');
const { validate, schemas } = require('../middleware/validator');

// Protect all faculty routes
router.use(authMiddleware);

// Faculty profile routes
router.get('/profile', facultyController.getProfile);
router.put('/profile', facultyController.updateProfile);
router.put('/change-password', facultyController.changePassword);

// Class management routes
router.get('/classes', facultyController.getClasses);
router.get('/classes/attendance', facultyController.getClassAttendance);
router.get('/classes/:id', facultyController.getClassById);
router.post('/classes', validate(schemas.createCourse), facultyController.createClass);
router.put('/classes/:id', facultyController.updateClass);
router.delete('/classes/:id', facultyController.deleteClass);

// Attendance management routes
router.post('/classes/:id/attendance', facultyController.markAttendance);
router.get('/classes/:id/attendance', facultyController.getClassAttendance);
router.get('/attendance/export', facultyController.exportAttendance);

// Announcement routes
router.get('/announcements', facultyController.getAnnouncements);
router.post('/announcements', validate(schemas.createAnnouncement), facultyController.createAnnouncement);
router.delete('/announcements/:id', facultyController.deleteAnnouncement);

// Analytics and defaulters routes
router.get('/analytics', facultyController.getAnalytics);
router.get('/defaulters', facultyController.getDefaulters);
router.post('/notify-defaulter', facultyController.notifyDefaulter);
router.post('/notify-all-defaulters', facultyController.notifyAllDefaulters);

// Leave request routes
router.get('/leave-requests', facultyController.getLeaveRequests);
router.post('/leave-requests', facultyController.createLeaveRequest);
router.put('/leave-requests/:id', facultyController.updateLeaveRequestStatus);
router.delete('/leave-requests/:id', facultyController.deleteLeaveRequest);

// Add QR session creation route
router.post('/qr-session', facultyController.createQRSession);

// Add schedule class route
router.post('/schedule-class', facultyController.scheduleClass);

// Get all scheduled classes for faculty
router.get('/scheduled-classes', facultyController.getScheduledClasses);

// Delete a scheduled class by ID
router.delete('/scheduled-classes/:id', facultyController.deleteScheduledClass);

// Enrollment request management
router.get('/enroll-requests', facultyController.getEnrollmentRequests);
router.post('/enroll-requests/:requestId/approve', facultyController.approveEnrollmentRequest);
router.post('/enroll-requests/:requestId/reject', facultyController.rejectEnrollmentRequest);

// Student attendance routes
router.get('/classes/:classId/students', facultyController.getStudentsForClass);
router.get('/classes/:classId/students/:studentId/attendance', facultyController.getStudentAttendance);
router.get('/classes/:classId/students/:studentId/attendance/export', facultyController.exportStudentAttendance);

// Class history routes
router.get('/class-history', facultyController.getClassHistory);
router.get('/class-history/export', facultyController.exportClassHistory);

// Attendance processing routes
router.post('/attendance/process-expired', facultyController.processExpiredSessions);
router.post('/attendance/sessions/:sessionId/mark-absent', facultyController.markAbsentForSession);
router.get('/attendance/sessions/:sessionId/stats', facultyController.getSessionAttendanceStats);

// Condonation routes
router.get('/condonation', facultyController.getCondonationRequests);
router.put('/condonation/:id', facultyController.updateCondonationRequest);

module.exports = router; 