const facultyService = require('../services/faculty.service');
const AttendanceService = require('../services/attendanceService');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

const facultyController = {
  getProfile: async (req, res, next) => {
    try {
      const facultyId = req.user.id;
      const faculty = await facultyService.getProfile(facultyId);
      res.json({ success: true, faculty });
    } catch (error) {
      next(error);
    }
  },
  
  updateProfile: async (req, res, next) => {
    try {
      const facultyId = req.user.id;
      const faculty = await facultyService.updateProfile(facultyId, req.body);
      res.json({ success: true, faculty });
    } catch (error) {
      next(error);
    }
  },

  getClasses: async (req, res, next) => {
    try {
      const classes = await facultyService.getClasses(req.user.id);
      res.json({ success: true, classes });
    } catch (error) {
      next(error);
    }
  },

  getClassById: async (req, res, next) => {
    try {
      const course = await facultyService.getClassById(req.user.id, req.params.id);
      res.json({ success: true, course });
    } catch (error) {
      next(error);
    }
  },

  createClass: async (req, res, next) => {
    try {
      const course = await facultyService.createClass(req.user.id, req.body);
      res.status(201).json({ success: true, class: course });
    } catch (error) {
      next(error);
    }
  },

  updateClass: async (req, res, next) => {
    try {
      const updatedCourse = await facultyService.updateClass(req.user.id, req.params.id, req.body);
      res.json({ success: true, class: updatedCourse });
    } catch (error) {
      next(error);
    }
  },

  deleteClass: async (req, res, next) => {
    try {
      await facultyService.deleteClass(req.user.id, req.params.id);
      res.json({ success: true, message: 'Class deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  markAttendance: (req, res) => {
    res.status(501).json({ message: 'Not Implemented: markAttendance' });
  },

  getClassAttendance: async (req, res, next) => {
    try {
      const filters = {
        date: req.query.date,
        classId: req.query.classId,
        studentId: req.query.studentId
      };
      const pagination = parsePagination(req.query);
      const { records, total } = await facultyService.getClassAttendance(req.user.id, filters, pagination);
      res.json(paginatedResponse(records, total, { page: pagination.page, limit: pagination.limit }));
    } catch (error) {
      next(error);
    }
  },

  exportAttendance: async (req, res, next) => {
    try {
      const result = await facultyService.exportAttendance(req.user.id, req.query);
      if (result.format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="attendance-${new Date().toISOString().split('T')[0]}.csv"`);
        res.send(result.content);
      } else {
        res.json({ success: true, data: result.data, format: result.format });
      }
    } catch (error) {
      next(error);
    }
  },

  getAnnouncements: async (req, res, next) => {
    try {
      const announcements = await facultyService.getAnnouncements(req.user.id);
      res.json({ success: true, announcements });
    } catch (error) {
      next(error);
    }
  },

  createAnnouncement: async (req, res, next) => {
    try {
      const announcement = await facultyService.createAnnouncement(req.user.id, req.body);
      res.json({ success: true, announcement });
    } catch (error) {
      next(error);
    }
  },

  deleteAnnouncement: async (req, res, next) => {
    try {
      await facultyService.deleteAnnouncement(req.user.id, req.params.id);
      res.json({ success: true, message: 'Announcement deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  getAnalytics: async (req, res, next) => {
    try {
      const facultyId = req.user.faculty?.id || req.user.id;
      const data = await facultyService.getAnalytics(facultyId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getDefaulters: async (req, res, next) => {
    try {
      const defaulters = await facultyService.getDefaulters(req.user.id);
      res.json({ success: true, defaulters });
    } catch (error) {
      next(error);
    }
  },

  notifyDefaulter: async (req, res, next) => {
    try {
      const { studentId, classId } = req.body;
      const result = await facultyService.notifyDefaulter(req.user.id, studentId, classId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  notifyAllDefaulters: async (req, res, next) => {
    try {
      const result = await facultyService.notifyAllDefaulters(req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getLeaveRequests: async (req, res, next) => {
    try {
      const leaveRequests = await facultyService.getLeaveRequests(req.user.id);
      res.json({ success: true, leaveRequests });
    } catch (error) {
      next(error);
    }
  },

  updateLeaveRequestStatus: async (req, res, next) => {
    try {
      const leaveRequest = await facultyService.updateLeaveRequestStatus(req.user.id, req.params.id, req.body.status);
      res.json({ success: true, leaveRequest, message: `Leave request ${req.body.status.toLowerCase()} successfully` });
    } catch (error) {
      next(error);
    }
  },

  createLeaveRequest: async (req, res, next) => {
    try {
      const leaveRequest = await facultyService.createLeaveRequest(req.user.id, req.body);
      res.json({ success: true, leaveRequest, message: 'Leave request created successfully' });
    } catch (error) {
      next(error);
    }
  },

  deleteLeaveRequest: async (req, res, next) => {
    try {
      await facultyService.deleteLeaveRequest(req.user.id, req.params.id);
      res.json({ success: true, message: 'Leave request deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  getEnrollmentRequests: async (req, res, next) => {
    try {
      const requests = await facultyService.getEnrollmentRequests(req.user.id);
      res.json({ success: true, requests });
    } catch (error) {
      next(error);
    }
  },

  approveEnrollmentRequest: async (req, res, next) => {
    try {
      await facultyService.approveEnrollmentRequest(req.params.requestId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  },

  rejectEnrollmentRequest: async (req, res, next) => {
    try {
      await facultyService.rejectEnrollmentRequest(req.params.requestId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  },

  scheduleClass: async (req, res, next) => {
    try {
      const scheduledSession = await facultyService.scheduleClass(req.user.id, req.body);
      res.status(201).json({ success: true, scheduledSession, message: 'Class scheduled successfully' });
    } catch (error) {
      next(error);
    }
  },

  getScheduledClasses: async (req, res, next) => {
    try {
      const scheduledClasses = await facultyService.getScheduledClasses(req.user.id);
      res.json({ success: true, scheduledClasses });
    } catch (error) {
      next(error);
    }
  },

  deleteScheduledClass: async (req, res, next) => {
    try {
      await facultyService.deleteScheduledClass(req.user.id, req.params.id);
      res.json({ success: true, message: 'Scheduled class deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  changePassword: async (req, res, next) => {
    try {
      await facultyService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
      res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
      next(error);
    }
  },

  createQRSession: async (req, res, next) => {
    try {
      const result = await facultyService.createQRSession(req.user.id, req.body.classId, req.body.duration);
      res.status(201).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  getStudentsForClass: async (req, res, next) => {
    try {
      const students = await facultyService.getStudentsForClass(req.user.id, req.params.classId);
      res.json({ success: true, students });
    } catch (error) {
      next(error);
    }
  },

  getStudentAttendance: async (req, res, next) => {
    try {
      const attendance = await facultyService.getStudentAttendance(req.user.id, req.params.classId, req.params.studentId, req.query.date);
      res.json({ success: true, attendance });
    } catch (error) {
      next(error);
    }
  },

  exportStudentAttendance: async (req, res, next) => {
    try {
      const result = await facultyService.exportStudentAttendance(req.user.id, req.params.classId, req.params.studentId, req.query.format, req.query.date);
      if (result.format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
        res.send(result.data);
      } else {
        res.json({ success: true, attendance: result.data });
      }
    } catch (error) {
      next(error);
    }
  },

  getClassHistory: async (req, res, next) => {
    try {
      const result = await facultyService.getClassHistory(req.user.id, req.query.viewType, req.query.period);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  exportClassHistory: async (req, res, next) => {
    try {
      const result = await facultyService.exportClassHistory(req.user.id, req.query);
      if (result.format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
        res.send(result.data);
      } else {
        res.json({ success: true, ...result.data });
      }
    } catch (error) {
      next(error);
    }
  },

  processExpiredSessions: async (req, res, next) => {
    try {
      const result = await AttendanceService.processExpiredSessions();
      if (result.success) {
        res.json({
          success: true,
          message: result.message,
          totalProcessed: result.totalProcessed,
          totalAbsentMarked: result.totalAbsentMarked,
          results: result.results
        });
      } else {
        res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      next(error);
    }
  },

  markAbsentForSession: async (req, res, next) => {
    try {
      if (!req.params.sessionId) {
        return res.status(400).json({ success: false, message: 'Session ID is required' });
      }
      const result = await AttendanceService.markAbsentForExpiredSession(req.params.sessionId);
      if (result.success) {
        res.json({
          success: true,
          message: result.message,
          processed: result.processed,
          absentCount: result.absentCount,
          totalEnrolled: result.totalEnrolled,
          presentCount: result.presentCount
        });
      } else {
        res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      next(error);
    }
  },

  getSessionAttendanceStats: async (req, res, next) => {
    try {
      if (!req.params.sessionId) {
        return res.status(400).json({ success: false, message: 'Session ID is required' });
      }
      const result = await AttendanceService.getSessionAttendanceStats(req.params.sessionId);
      if (result.success) {
        res.json({
          success: true,
          data: result.data
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      next(error);
    }
  },

  getCondonationRequests: async (req, res, next) => {
    try {
      const facultyId = req.user.faculty?.id;
      if (!facultyId) return res.status(403).json({ success: false, message: 'Not a faculty' });
      
      const courses = await prisma.course.findMany({ where: { faculty_id: facultyId }, select: { id: true } });
      const courseIds = courses.map(c => c.id);
      
      const requests = await prisma.condonationRequest.findMany({
        where: { courseId: { in: courseIds } },
        include: {
          student: { select: { name: true, roll_number: true, email: true } },
          course: { select: { name: true, code: true } }
        }
      });
      res.json({ success: true, data: requests });
    } catch (error) {
      next(error);
    }
  },

  updateCondonationRequest: async (req, res, next) => {
    try {
      const facultyId = req.user.faculty?.id;
      if (!facultyId) return res.status(403).json({ success: false, message: 'Not a faculty' });
      const { id } = req.params;
      const { status, facultyNote } = req.body;
      
      const reqObj = await prisma.condonationRequest.update({
        where: { id },
        data: {
          status,
          facultyNote,
          reviewedBy: facultyId,
          reviewedAt: new Date()
        }
      });
      res.json({ success: true, data: reqObj });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = facultyController;