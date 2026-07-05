const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const authMiddleware = require('../middleware/authMiddleware');
const studentController = require('../controllers/studentController');
const { validate, schemas } = require('../middleware/validator');
const { qrScanLimiter, heavyLimiter } = require('../middleware/rateLimiter');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Profile
router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);

// Courses
router.get('/courses', studentController.getCourses);
router.get('/all-courses', async (req, res) => {
  try {
    // Get all available courses for enrollment
    const allCourses = await prisma.course.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        semester: true,
        room: true,
        schedule: true,
        batch: true,
        faculty: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            students: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Format the response to match frontend expectations
    const formattedCourses = allCourses.map(course => ({
      id: course.id,
      name: course.name,
      code: course.code,
      semester: course.semester,
      room: course.room || 'TBA',
      schedule: course.schedule || 'TBA',
      batch: course.batch || 'General',
      instructor: course.faculty?.name || 'TBA',
      faculty: course.faculty,
      enrolledStudents: course._count.students
    }));

    res.json({
      success: true,
      data: formattedCourses
    });
  } catch (error) {
    console.error('Error fetching all courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses'
    });
  }
});

// Attendance
router.get('/attendance', studentController.getAttendance);
router.get('/scan-history', studentController.getScanHistory);
router.post('/scan-qr', qrScanLimiter, validate(schemas.markAttendance), studentController.scanQR);
router.get('/scan-history/export', heavyLimiter, studentController.exportScanHistory);

// Debug endpoint to check QR session details
router.get('/debug/qr-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Validate sessionId format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(sessionId)) {
      return res.status(400).json({ success: false, message: 'Invalid session ID format' });
    }
    
    const qrSession = await prisma.qRSession.findUnique({ 
      where: { id: sessionId },
      include: {
        faculty: {
          select: { id: true, name: true, email: true }
        },
        course: {
          select: { id: true, name: true, code: true }
        }
      }
    });
    
    if (!qrSession) {
      return res.status(404).json({ success: false, message: 'QR session not found' });
    }
    
    const now = new Date();
    const isActive = now >= qrSession.date && now <= qrSession.expiresAt;
    const isExpired = now > qrSession.expiresAt;
    const isNotYetActive = now < qrSession.date;
    
    res.json({
      success: true,
      session: {
        id: qrSession.id,
        subject: qrSession.subject,
        date: qrSession.date,
        expiresAt: qrSession.expiresAt,
        faculty: qrSession.faculty,
        course: qrSession.course
      },
      timing: {
        now,
        isActive,
        isExpired,
        isNotYetActive,
        timeUntilExpiry: qrSession.expiresAt.getTime() - now.getTime(),
        timeSinceStart: now.getTime() - qrSession.date.getTime()
      }
    });
  } catch (error) {
    console.error('Debug QR session error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Announcements
router.get('/announcements', studentController.getAnnouncements);
router.post('/announcements/:id/bookmark', studentController.bookmarkAnnouncement);
router.delete('/announcements/:id/bookmark', studentController.unbookmarkAnnouncement);

// Leave Requests
router.get('/leave-requests', studentController.getLeaveRequests);
router.post('/leave-requests', validate(schemas.submitLeaveRequest), studentController.createLeaveRequest);

// Get today's scheduled classes
router.get('/today-classes', async (req, res) => {
  try {
    if (!req.user.student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Not a student account.'
      });
    }

    const studentId = req.user.student.id;

    // Get the courses the student is enrolled in
    const studentWithCourses = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        courses: {
          select: {
            id: true,
            name: true,
            code: true,
            faculty: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    if (!studentWithCourses) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const courseIds = studentWithCourses.courses.map(course => course.id);

    // Get today's QR sessions for the student's courses
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // Start of tomorrow

    // Fetch all QR sessions for today for the student's courses
    const todaySessions = await prisma.qRSession.findMany({
      where: {
        date: {
          gte: today,
          lt: tomorrow
        },
        courseId: { in: courseIds }
      },
      include: {
        faculty: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        date: 'asc'
      }
    });

    // For each session, build a class entry (can be multiple per course)
    const todayClasses = todaySessions.map(session => ({
      id: session.courseId,
      name: session.subject,
      code: null, // Can be filled if needed by joining with course info
      faculty: session.faculty?.name || '',
      sessionId: session.id,
      scheduledTime: session.time,
      scheduledDate: session.date,
      duration: session.duration || null,
      room: session.room || null,
      attendanceStatus: null, // Can be filled if needed by checking attendance
      isActive: new Date() >= session.date && new Date() <= session.expiresAt,
      qrCodeData: session.id
    }));

    res.json({ success: true, data: todayClasses });
  } catch (error) {
    console.error('Error fetching today\'s classes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch today\'s classes' });
  }
});

// Get upcoming scheduled classes
router.get('/upcoming-classes', studentController.getUpcomingClasses);

// Enrollment
router.post('/enroll', studentController.requestEnrollment);

// Get attendance statistics
router.get('/statistics', async (req, res) => {
  try {
    if (!req.user.student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Not a student account.'
      });
    }

    const studentId = req.user.student.id;

    // Total classes (based on courses the student is enrolled in)
    const enrolledCourses = await prisma.course.findMany({
      where: {
        students: {
          some: {
            id: studentId
          }
        }
      },
      select: {
        id: true,
        name: true,
        _count: {
          select: { attendance: true }
        }
      }
    });

    const totalClasses = enrolledCourses.length;

    // Overall attendance
    const totalAttendanceRecords = await prisma.attendance.count({
      where: { student_id: studentId }
    });

    const presentAttendanceRecords = await prisma.attendance.count({
      where: { student_id: studentId, status: { equals: 'present', mode: 'insensitive' } }
    });

    const attendanceRate = totalAttendanceRecords > 0
      ? (presentAttendanceRecords / totalAttendanceRecords) * 100
      : 0;

    // Present today
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // Start of tomorrow

    const presentToday = await prisma.attendance.count({
      where: {
        student_id: studentId,
        status: { equals: 'present', mode: 'insensitive' },
        date: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    // Total absences
    const totalAbsences = await prisma.attendance.count({
      where: { student_id: studentId, status: { equals: 'absent', mode: 'insensitive' } }
    });

    // Monthly attendance data for chart
    const monthlyData = [];
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 12; i++) {
      const monthStart = new Date(currentYear, i, 1);
      const monthEnd = new Date(currentYear, i + 1, 0, 23, 59, 59, 999); // End of month

      const monthTotal = await prisma.attendance.count({
        where: {
          student_id: studentId,
          date: {
            gte: monthStart,
            lte: monthEnd
          }
        }
      });

      const monthPresent = await prisma.attendance.count({
        where: {
          student_id: studentId,
          status: { equals: 'present', mode: 'insensitive' },
          date: {
            gte: monthStart,
            lte: monthEnd
          }
        }
      });

      const monthAttendanceRate = monthTotal > 0 ? (monthPresent / monthTotal) * 100 : 0;

      monthlyData.push({
        month: new Date(currentYear, i, 1).toLocaleString('default', { month: 'short' }),
        attendance: parseFloat(monthAttendanceRate.toFixed(1))
      });
    }

    // Course performance data for chart
    const coursePerformance = await Promise.all(enrolledCourses.map(async (course) => {
      const coursePresent = await prisma.attendance.count({
        where: {
          student_id: studentId,
          course_id: course.id,
          status: { equals: 'present', mode: 'insensitive' }
        }
      });

      const courseTotal = await prisma.attendance.count({
        where: {
          student_id: studentId,
          course_id: course.id,
        }
      });

      const percentage = courseTotal > 0 ? (coursePresent / courseTotal) * 100 : 0;

      return {
        name: course.name,
        value: parseFloat(percentage.toFixed(1))
      };
    }));

    res.json({
      success: true,
      data: {
        totalClasses,
        attendanceRate: parseFloat(attendanceRate.toFixed(1)),
        presentToday,
        totalAbsences,
        monthlyData,
        coursePerformance,
      }
    });
  } catch (error) {
    console.error('Error fetching attendance statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance statistics',
      error: error.message
    });
  }
});

// Get all available courses (for enrollment requests)
router.get('/all-courses', async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        faculty: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Error fetching all courses:', error);
    res.status(500).json({ success: false, message: 'Error fetching all courses' });
  }
});

// Get analytics
router.get('/analytics', studentController.getAnalytics);

// Timetable, Risk, Condonation
router.get('/timetable', studentController.getTimetable);
router.get('/attendance/risk', studentController.getAttendanceRisk);
router.post('/condonation', studentController.requestCondonation);

module.exports = router; 