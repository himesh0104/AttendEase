const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticateToken = require('../middleware/authMiddleware');
const { rbac } = require('../middleware/rbac');
const multer = require('multer');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const upload = multer();

// --- Route to create the very first admin user (no auth required) ---
router.post('/create-initial-admin', async (req, res) => {
  try {
    const adminCount = await prisma.admin.count();
    if (adminCount > 0) {
      return res.status(403).json({ success: false, message: 'Initial admin already created.' });
    }

    const { name, email, password, inviteCode } = req.body;

    // Optional: Validate invite code for security
    if (inviteCode !== process.env.ADMIN_INVITE_CODE) {
      return res.status(401).json({ success: false, message: 'Invalid invite code.' });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await prisma.admin.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Initial admin created successfully.',
      admin: { id: newAdmin.id, name: newAdmin.name, email: newAdmin.email },
    });
  } catch (error) {
    console.error('Error creating initial admin:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// --- All other admin routes require authentication ---
router.use(authenticateToken);

// GET /api/admin/stats
router.get('/stats', adminController.getStats);
// Alias for frontend expectation: GET /api/admin/dashboard
router.get('/dashboard', adminController.getStats);

// User management
router.get('/users', adminController.listUsers);
router.post('/users', adminController.addUser);
router.delete('/users/:id', adminController.removeUser);
router.put('/users/:id', adminController.editUser);
router.get('/users/search', adminController.searchUsers);
router.get('/users/export', adminController.exportUsers);
router.get('/users/export-xlsx', adminController.exportUsersXLSX);
router.post('/users/:id/reset-password', adminController.resetPassword);
router.post('/users/import', upload.single('file'), adminController.importUsers);

// Reports/system logs
router.get('/reports', adminController.getReports);
router.get('/logs', adminController.getAdvancedLogs);

// Course/class management
router.get('/courses', adminController.listCourses);
router.post('/courses', adminController.createCourse);
router.put('/courses/:id', adminController.updateCourse);
router.delete('/courses/:id', adminController.deleteCourse);

// Faculty list for course assignment
router.get('/faculty', adminController.listFaculty);

// Batch management
router.get('/batches', adminController.listBatches);
router.post('/batches', adminController.createBatch);
router.put('/batches/:id', adminController.updateBatch);
router.delete('/batches/:id', adminController.deleteBatch);
router.post('/batches/:id/assign-students', adminController.assignStudentsToBatch);

// Attendance Oversight
router.get('/attendance', adminController.getAttendanceRecords); // filters: classId, studentId, dateFrom, dateTo
router.get('/attendance/export', adminController.exportAttendanceRecords); // filters: same as above
router.put('/attendance/:id/override', adminController.overrideAttendanceRecord); // override/correct attendance

// Department Management
router.get('/departments', adminController.getDepartments);
router.post('/departments', adminController.createDepartment);
router.put('/departments/:id', adminController.updateDepartment);
router.delete('/departments/:id', adminController.deleteDepartment);

// Leave and Enrollment Requests
router.get('/enrollment-requests', adminController.getEnrollmentRequests);
router.put('/enrollment-requests/:id', adminController.updateEnrollmentRequest);
router.get('/leave-requests', adminController.getLeaveRequests);
router.put('/leave-requests/:id', adminController.updateLeaveRequest);

// Announcements and Notifications
router.get('/announcements', adminController.getAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.put('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);
router.get('/notification-templates', adminController.getNotificationTemplates);
router.post('/notification-templates', adminController.createNotificationTemplate);

// Notification Routes
router.post('/notify', rbac('manage_communications'), adminController.sendNotification);

// New Routes
router.get('/detained-list', rbac('manage_users'), adminController.getDetainedList);
router.get('/timetable', rbac('manage_system'), adminController.getTimetable);
router.post('/timetable', rbac('manage_system'), adminController.createTimetable);
router.get('/academic-calendar', rbac('manage_system'), adminController.getAcademicCalendar);
router.post('/academic-calendar', rbac('manage_system'), adminController.createAcademicCalendar);

// System Settings & Security
router.get('/roles', adminController.getRoles);
router.post('/roles', adminController.createRole);
router.put('/roles/:id', adminController.updateRole);
router.delete('/roles/:id', adminController.deleteRole);
router.get('/permissions', adminController.getPermissions);
router.get('/audit-trails', adminController.getAuditTrails);
router.get('/system-logs', adminController.getSystemLogs);
router.get('/security-settings', adminController.getSecuritySettings);
router.put('/security-settings', adminController.updateSecuritySettings);

// Analytics and Reports
router.get('/analytics/metrics', adminController.getAnalyticsMetrics);
router.get('/analytics/attendance', adminController.getAnalyticsAttendance);
router.get('/analytics/departments', adminController.getAnalyticsDepartments);

// Support and Feedback
router.get('/support-tickets', adminController.getSupportTickets);
router.post('/support-tickets', adminController.createSupportTicket);
router.put('/support-tickets/:id', adminController.updateSupportTicket);
router.put('/support-tickets/:id/respond', adminController.respondToSupportTicket);
router.delete('/support-tickets/:id', adminController.deleteSupportTicket);
router.get('/feedback', adminController.getFeedback);
router.post('/feedback', adminController.createFeedback);
router.delete('/feedback/:id', adminController.deleteFeedback);

module.exports = router;
