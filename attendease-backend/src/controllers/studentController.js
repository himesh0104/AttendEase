const studentService = require('../services/student.service');
const { parsePagination, paginatedResponse } = require('../utils/pagination');
const ApiError = require('../utils/ApiError');

exports.scanQR = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    const studentId = req.user.student.id;
    await studentService.scanQR(studentId, sessionId);
    res.status(200).json({ success: true, message: 'Attendance marked successfully' });
  } catch (error) {
    next(error);
  }
};

exports.requestEnrollment = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;
    const request = await studentService.requestEnrollment(studentId, courseId);
    res.status(201).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

exports.bookmarkAnnouncement = async (req, res, next) => {
  try {
    const studentId = req.user.student.id;
    const announcementId = req.params.id;
    await studentService.bookmarkAnnouncement(studentId, announcementId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.unbookmarkAnnouncement = async (req, res, next) => {
  try {
    const studentId = req.user.student.id;
    const announcementId = req.params.id;
    await studentService.unbookmarkAnnouncement(studentId, announcementId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.getAnnouncements = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const data = await studentService.getAnnouncements(studentId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getLeaveRequests = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account or student record missing.');
    }
    const studentId = req.user.student.id;
    const data = await studentService.getLeaveRequests(studentId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.createLeaveRequest = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const data = await studentService.createLeaveRequest(studentId, req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    res.json({ success: true, data: req.user.student });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const { student } = req.body;
    const data = await studentService.updateProfile(studentId, student);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getCourses = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const data = await studentService.getCourses(studentId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getAttendance = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const { page, limit, skip, take } = parsePagination(req.query);
    
    const { formattedAttendance, total } = await studentService.getAttendance(studentId, { skip, take });
    
    res.json(paginatedResponse(formattedAttendance, total, { page, limit }));
  } catch (error) {
    next(error);
  }
};

exports.getScanHistory = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const { page, limit, skip, take } = parsePagination(req.query);
    
    const { formattedScanHistory, total } = await studentService.getScanHistory(studentId, { skip, take });
    
    res.json(paginatedResponse(formattedScanHistory, total, { page, limit }));
  } catch (error) {
    next(error);
  }
};

exports.getUpcomingClasses = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const data = await studentService.getUpcomingClasses(studentId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const studentId = req.user.student?.id || req.user.id;
    const data = await studentService.getAnalytics(studentId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.exportScanHistory = async (req, res, next) => {
  try {
    if (!req.user.student) {
      throw ApiError.forbidden('Access denied. Not a student account.');
    }
    const studentId = req.user.student.id;
    const format = req.query.format || 'csv';
    
    const exportData = await studentService.getExportScanHistory(studentId);

    if (format === 'csv') {
      if (exportData.length === 0) {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="scan-history-${new Date().toISOString().split('T')[0]}.csv"`);
        return res.send('');
      }
      const csvHeaders = Object.keys(exportData[0]).join(',');
      const csvRows = exportData.map(row =>
        Object.values(row).map(value => `"${value ?? ''}"`).join(',')
      );
      const csvContent = [csvHeaders, ...csvRows].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="scan-history-${new Date().toISOString().split('T')[0]}.csv"`);
      return res.send(csvContent);
    } else if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="scan-history-${new Date().toISOString().split('T')[0]}.json"`);
      return res.send(JSON.stringify(exportData, null, 2));
    } else {
      throw ApiError.badRequest('Invalid format');
    }
  } catch (error) {
    next(error);
  }
};

exports.getTimetable = async (req, res, next) => {
  try {
    const studentId = req.user.student?.id;
    if (!studentId) return res.status(403).json({ success: false, message: 'Not a student' });
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student.batchId) return res.json({ success: true, data: [] });
    
    const timetable = await prisma.timetable.findMany({
      where: { batchId: student.batchId },
      include: { course: { select: { name: true, code: true, faculty: { select: { name: true } } } } }
    });
    res.json({ success: true, data: timetable });
  } catch (error) {
    next(error);
  }
};

exports.getAttendanceRisk = async (req, res, next) => {
  try {
    const studentId = req.user.student?.id;
    if (!studentId) return res.status(403).json({ success: false, message: 'Not a student' });
    
    const courses = await prisma.course.findMany({
      where: { students: { some: { id: studentId } } }
    });
    
    const risks = [];
    for (const c of courses) {
      const total = await prisma.attendance.count({ where: { student_id: studentId, course_id: c.id } });
      const present = await prisma.attendance.count({ where: { student_id: studentId, course_id: c.id, status: 'present' } });
      const percent = total > 0 ? (present / total) * 100 : 0;
      
      let status = 'Safe';
      if (percent < 65) status = 'Detained';
      else if (percent < 75) status = 'Condonation Required';
      
      const needed = Math.max(0, Math.ceil(0.75 * total) - present);
      risks.push({ courseId: c.id, courseName: c.name, present, total, percent, status, needed });
    }
    res.json({ success: true, data: risks });
  } catch (error) {
    next(error);
  }
};

exports.requestCondonation = async (req, res, next) => {
  try {
    const studentId = req.user.student?.id;
    if (!studentId) return res.status(403).json({ success: false, message: 'Not a student' });
    const { courseId, reason, supportingDoc, currentPercent } = req.body;
    
    const reqObj = await prisma.condonationRequest.create({
      data: {
        studentId,
        courseId,
        reason,
        supportingDoc,
        currentPercent: currentPercent || 0
      }
    });
    res.json({ success: true, data: reqObj });
  } catch (error) {
    next(error);
  }
};