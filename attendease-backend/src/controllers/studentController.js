const prisma = require('../lib/prisma');
const crypto = require('crypto');
const SPPUService = require('../services/sppuService');

exports.scanQR = async (req, res) => {
  try {
    const { sessionId, sig, exp } = req.body;
    const studentId = req.user.student.id;
    
    console.log('[scanQR] Request:', { sessionId, studentId });
    
    if (!sessionId || !sig || !exp) {
      return res.status(400).json({ success: false, message: 'Missing required QR fields' });
    }
    
    // Verify HMAC Signature
    const payload = `${sessionId}:${exp}`;
    const expectedSig = crypto.createHmac('sha256', process.env.JWT_SECRET || 'secret').update(payload).digest('hex');
    
    if (sig !== expectedSig) {
      return res.status(400).json({ success: false, message: 'Invalid or forged QR code' });
    }

    // Validate sessionId format (should be UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(sessionId)) {
      console.log('[scanQR] Invalid sessionId format:', sessionId);
      return res.status(400).json({ success: false, message: 'Invalid session ID format' });
    }
    // Find QR session
    const qrSession = await prisma.qRSession.findUnique({ where: { id: sessionId } });
    if (!qrSession) {
      console.log('[scanQR] QR session not found:', sessionId);
      return res.status(404).json({ success: false, message: 'QR session not found' });
    }
    
    console.log('[scanQR] QR session found:', { subject: qrSession.subject, date: qrSession.date, expiresAt: qrSession.expiresAt });
    
    // Debug log for session timing
    const now = new Date();
    console.log('[scanQR] Timing check - now:', now, 'session start:', qrSession.date, 'expires:', qrSession.expiresAt);
    
    // Check if session has expired
    if (now > qrSession.expiresAt) {
      console.log('[scanQR] Session expired');
      return res.status(400).json({ success: false, message: 'QR session has expired' });
    }
    
    // Check if session is too early (allow 5 minutes buffer before session start)
    const fiveMinutesBefore = new Date(qrSession.date.getTime() - 5 * 60000);
    if (now < fiveMinutesBefore) {
      console.log('[scanQR] Session not yet active');
      return res.status(400).json({ success: false, message: 'QR session is not yet active' });
    }
    // Check if attendance already marked
    const alreadyMarked = await prisma.attendance.findFirst({
      where: {
        student_id: studentId,
        qrSessionId: sessionId,
      },
    });
    if (alreadyMarked) {
      console.log('[scanQR] Attendance already marked');
      return res.status(400).json({ success: false, message: 'Attendance already marked for this session' });
    }
    // Find the student's course matching the QR session's subject and year
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { courses: true }
    });
    if (!student) {
      console.log('[scanQR] Student not found:', studentId);
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    console.log('[scanQR] Student courses:', student.courses.map(c => c.name));
    
    // Try to match by subject name (and optionally year if available)
    const matchedCourse = student.courses.find(
      c => c.name === qrSession.subject
    );
    if (!matchedCourse) {
      console.log('[scanQR] No matching course found for subject:', qrSession.subject);
      return res.status(400).json({ success: false, message: 'No matching course found for this QR session' });
    }
    
    console.log('[scanQR] Course matched:', matchedCourse.name);
    
    // Mark attendance (status: PRESENT) using upsert to avoid race conditions
    const attendance = await prisma.attendance.upsert({
      where: {
        student_id_qrSessionId: {
          student_id: studentId,
          qrSessionId: sessionId
        }
      },
      update: {
        status: 'PRESENT'
      },
      create: {
        student_id: studentId,
        course_id: matchedCourse.id,
        date: qrSession.date,
        status: 'PRESENT',
        qrSessionId: sessionId,
      }
    });
    
    console.log('[scanQR] Attendance marked successfully:', attendance.id);
    return res.status(200).json({ success: true, message: 'Attendance marked successfully' });
  } catch (error) {
    console.error('[scanQR] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to scan QR' });
  }
};

exports.requestEnrollment = async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Missing courseId' });
    }
    // Check if request already exists
    const existing = await prisma.enrollmentRequest.findFirst({
      where: { studentId, courseId, status: 'PENDING' }
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Enrollment request already pending' });
    }
    const request = await prisma.enrollmentRequest.create({
      data: { studentId, courseId, status: 'PENDING' }
    });
    return res.status(201).json({ success: true, request });
  } catch (error) {
    console.error('Error creating enrollment request:', error);
    return res.status(500).json({ success: false, message: 'Failed to create enrollment request' });
  }
};

exports.bookmarkAnnouncement = async (req, res) => {
  try {
    const studentId = req.user.student.id;
    const announcementId = req.params.id;
    // Check if already bookmarked
    const existing = await prisma.announcementBookmark.findUnique({
      where: { userId_announcementId: { userId: studentId, announcementId } }
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Already bookmarked' });
    }
    await prisma.announcementBookmark.create({
      data: { userId: studentId, announcementId }
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Error bookmarking announcement:', error);
    res.status(500).json({ success: false, message: 'Failed to bookmark announcement' });
  }
};

exports.unbookmarkAnnouncement = async (req, res) => {
  try {
    const studentId = req.user.student.id;
    const announcementId = req.params.id;
    await prisma.announcementBookmark.delete({
      where: { userId_announcementId: { userId: studentId, announcementId } }
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Error unbookmarking announcement:', error);
    res.status(500).json({ success: false, message: 'Failed to unbookmark announcement' });
  }
};

// Update getAnnouncements to include bookmark status
exports.getAnnouncements = async (req, res) => {
  try {
    if (!req.user.student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Not a student account.'
      });
    }
    const studentId = req.user.student.id;
    // First, get the courses the student is enrolled in
    const studentWithCourses = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        courses: { select: { id: true } }
      }
    });
    if (!studentWithCourses) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    const courseIds = studentWithCourses.courses.map(course => course.id);
    // Fetch bookmarks for this student
    const bookmarks = await prisma.announcementBookmark.findMany({
      where: { userId: studentId },
      select: { announcementId: true }
    });
    const bookmarkedIds = new Set(bookmarks.map(b => b.announcementId));
    // Now, fetch announcements for those courses or general announcements
    const announcements = await prisma.announcement.findMany({
      where: {
        OR: [
          { courseId: { in: courseIds } },
          { courseId: null }
        ]
      },
      include: {
        course: { select: { name: true } },
        faculty: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    const formattedAnnouncements = announcements.map(a => ({
      ...a,
      className: a.course?.name,
      facultyName: a.faculty?.name,
      bookmarked: bookmarkedIds.has(a.id)
    }));
    res.json({ success: true, data: formattedAnnouncements });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch announcements' });
  }
};

exports.getLeaveRequests = async (req, res) => {
  try {
    if (!req.user.student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Not a student account or student record missing.'
      });
    }

    const studentId = req.user.student.id;

    const leaveRequests = await prisma.leaveRequest.findMany({
      where: { studentId },
      orderBy: { startDate: 'desc' }
    });

    res.json({ success: true, data: leaveRequests });
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch leave requests' });
  }
};

exports.createLeaveRequest = async (req, res) => {
  try {
    const studentId = req.user.student.id;
    const { startDate, endDate, reason, type, courseId } = req.body;

    if (!startDate || !endDate || !reason || !type || !courseId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Validate course exists
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(400).json({ success: false, message: 'Selected course does not exist.' });
    }
    // Validate student is enrolled in the course
    const enrolled = await prisma.course.findFirst({
      where: {
        id: courseId,
        students: { some: { id: studentId } }
      }
    });
    if (!enrolled) {
      return res.status(400).json({ success: false, message: 'You are not enrolled in the selected course.' });
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        studentId,
        courseId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        type,
        status: 'pending'
      }
    });

    res.status(201).json({ success: true, data: leaveRequest });
  } catch (error) {
    console.error('Error creating leave request:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create leave request' });
  }
};

exports.getProfile = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }
        res.json({
            success: true,
            data: req.user.student
        });
    } catch (error) {
        console.error('Error fetching student profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching student profile'
        });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }
        const { student } = req.body;
        if (!student) {
            return res.status(400).json({
                success: false,
                message: 'Student data is required'
            });
        }
        const updatedStudent = await prisma.student.update({
            where: { id: req.user.student.id },
            data: {
                name: student.name,
                email: student.email,
                semester: parseInt(student.semester),
                admissionYear: parseInt(student.admissionYear),
                rollNumber: student.rollNumber,
                phoneNumber: student.phoneNumber
            }
        });
        res.json({
            success: true,
            data: updatedStudent
        });
    } catch (error) {
        console.error('Error updating student profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating student profile'
        });
    }
};

exports.getCourses = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }
        const courses = await prisma.course.findMany({
            where: {
                students: {
                    some: {
                        id: req.user.student.id
                    }
                }
            },
            select: {
                id: true,
                name: true,
                code: true,
                semester: true,
                faculty: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });
        res.json({
            success: true,
            data: courses
        });
    } catch (error) {
        console.error('Error fetching student courses:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching student courses'
        });
    }
};

exports.getAttendance = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }
        const attendance = await prisma.attendance.findMany({
            where: {
                student_id: req.user.student.id
            },
            include: {
                courses: {
                    select: {
                        id: true,
                        name: true,
                        code: true
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });
        // Debug log: raw attendance data
        console.log('[getAttendance] Raw attendance:', JSON.stringify(attendance, null, 2));

        // Format the data for frontend (flatten course info)
        const formattedAttendance = attendance.map(record => ({
            id: record.id,
            date: record.date,
            status: record.status,
            courseId: record.courses?.id || record.course_id,
            courseName: record.courses?.name || '',
            courseCode: record.courses?.code || '',
            qrSessionId: record.qrSessionId || null,
            createdAt: record.created_at,
            updatedAt: record.updated_at
        }));
        // Debug log: formatted attendance data
        console.log('[getAttendance] Formatted attendance:', JSON.stringify(formattedAttendance, null, 2));

        res.json({
            success: true,
            data: formattedAttendance
        });
    } catch (error) {
        console.error('Error fetching attendance records:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance records'
        });
    }
};

exports.getScanHistory = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }
        const scanHistory = await prisma.attendance.findMany({
            where: {
                student_id: req.user.student.id
            },
            include: {
                courses: {
                    select: {
                        id: true,
                        name: true,
                        code: true
                    }
                },
                qrSession: {
                    select: {
                        id: true,
                        subject: true,
                        topic: true,
                        date: true,
                        time: true
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });

        // Format the data to match frontend expectations
        const formattedScanHistory = scanHistory.map(record => ({
            id: record.id,
            courseName: record.courses?.name || 'Unknown Course',
            courseCode: record.courses?.code || 'N/A',
            sessionId: record.qrSession?.id || 'N/A',
            sessionSubject: record.qrSession?.subject || 'N/A',
            sessionTopic: record.qrSession?.topic || 'N/A',
            scanTime: record.createdAt,
            date: record.date,
            status: record.status,
            qrSessionDate: record.qrSession?.date || null,
            qrSessionTime: record.qrSession?.time || null
        }));

        res.json({
            success: true,
            data: formattedScanHistory
        });
    } catch (error) {
        console.error('Error fetching scan history:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching scan history'
        });
    }
};

exports.getUpcomingClasses = async (req, res) => {
    try {
        if (!req.user.student) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Not a student account.'
            });
        }

        // Get student's enrolled courses
        const studentCourses = await prisma.course.findMany({
            where: {
                students: {
                    some: {
                        id: req.user.student.id
                    }
                }
            },
            select: {
                id: true
            }
        });

        const courseIds = studentCourses.map(course => course.id);

        // Get upcoming scheduled sessions for these courses
        const upcomingClasses = await prisma.qRSession.findMany({
            where: {
                faculty: {
                    courses: {
                        some: {
                            id: {
                                in: courseIds
                            }
                        }
                    }
                },
                date: {
                    gte: new Date()
                }
            },
            include: {
                faculty: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                date: 'asc'
            }
        });

        res.json({
            success: true,
            data: upcomingClasses
        });
    } catch (error) {
        console.error('Error fetching upcoming classes:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching upcoming classes'
        });
    }
};

exports.getAnalytics = async (req, res) => {
  try {
    const studentId = req.user.student?.id || req.user.id;
    const attendanceRecords = await prisma.attendance.findMany({
      where: { student_id: studentId },
      include: { course: true }
    });
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'PRESENT').length;
    const absent = attendanceRecords.filter(r => r.status === 'ABSENT').length;
    const late = attendanceRecords.filter(r => r.status === 'LATE').length;
    const overallAttendance = total > 0 ? Math.round((present / total) * 100) : 0;
    
    const neededForSafety = SPPUService.classesNeededForSafety(present, total);
    const canMiss = SPPUService.classesCanMiss(present, total);

    const courseStats = {};
    attendanceRecords.forEach(r => {
      const code = r.course?.code || r.course_id;
      if (!courseStats[code]) {
        courseStats[code] = { id: r.course_id, name: r.course?.name || '', code, total: 0, present: 0, absent: 0, late: 0 };
      }
      courseStats[code].total++;
      if (r.status === 'PRESENT') courseStats[code].present++;
      if (r.status === 'ABSENT') courseStats[code].absent++;
      if (r.status === 'LATE') courseStats[code].late++;
    });
    
    const courses = Object.values(courseStats).map(c => ({
      ...c,
      attendance: c.total > 0 ? Math.round((c.present / c.total) * 100) : 0,
      neededForSafety: SPPUService.classesNeededForSafety(c.present, c.total),
      canMiss: SPPUService.classesCanMiss(c.present, c.total)
    }));

    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = month.toLocaleString('default', { month: 'short' });
      const monthRecords = attendanceRecords.filter(r => {
        const d = new Date(r.date);
        return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
      });
      const monthPresent = monthRecords.filter(r => r.status === 'PRESENT').length;
      const monthTotal = monthRecords.length;
      monthlyData.push({
        month: monthStr,
        attendance: monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0
      });
    }
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const attendanceByDay = days.map((day, idx) => {
      const dayRecords = attendanceRecords.filter(r => new Date(r.date).getDay() === idx);
      const dayPresent = dayRecords.filter(r => r.status === 'PRESENT').length;
      const dayTotal = dayRecords.length;
      return {
        day,
        attendance: dayTotal > 0 ? Math.round((dayPresent / dayTotal) * 100) : 0
      };
    });
    res.json({
      success: true,
      data: {
        overallAttendance,
        neededForSafety,
        canMiss,
        present,
        absent,
        late,
        courses,
        monthlyData,
        attendanceByDay
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
}; 

exports.exportScanHistory = async (req, res) => {
  try {
    if (!req.user.student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Not a student account.'
      });
    }
    const format = req.query.format || 'csv';
    // Reuse scan history logic
    const scanHistory = await prisma.attendance.findMany({
      where: {
        student_id: req.user.student.id
      },
      include: {
        courses: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        qrSession: {
          select: {
            id: true,
            subject: true,
            topic: true,
            date: true,
            time: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });
    // Format for export
    const exportData = scanHistory.map(record => ({
      ID: record.id,
      'Course Name': record.courses?.name || 'Unknown Course',
      'Course Code': record.courses?.code || 'N/A',
      'Session ID': record.qrSession?.id || 'N/A',
      'Session Subject': record.qrSession?.subject || 'N/A',
      'Session Topic': record.qrSession?.topic || 'N/A',
      'Scan Time': record.createdAt,
      'Date': record.date,
      'Status': record.status,
      'QR Session Date': record.qrSession?.date || null,
      'QR Session Time': record.qrSession?.time || null
    }));
    if (format === 'csv') {
      // CSV headers
      const csvHeaders = Object.keys(exportData[0] || {}).join(',');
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
      return res.status(400).json({ error: 'Invalid format' });
    }
  } catch (error) {
    console.error('Error exporting scan history:', error);
    res.status(500).json({ success: false, message: 'Failed to export scan history' });
  }
}; 