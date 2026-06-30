const prisma = require('../lib/prisma');
const ApiError = require('../utils/ApiError');

class StudentService {
  async scanQR(studentId, sessionId) {
    console.log('[scanQR] Request:', { sessionId, studentId });
    const qrSession = await prisma.qRSession.findUnique({ where: { id: sessionId } });
    if (!qrSession) {
      console.log('[scanQR] QR session not found:', sessionId);
      throw ApiError.notFound('QR session not found');
    }
    
    console.log('[scanQR] QR session found:', { subject: qrSession.subject, date: qrSession.date, expiresAt: qrSession.expiresAt });
    
    const now = new Date();
    console.log('[scanQR] Timing check - now:', now, 'session start:', qrSession.date, 'expires:', qrSession.expiresAt);
    
    if (now > qrSession.expiresAt) {
      console.log('[scanQR] Session expired');
      throw ApiError.badRequest('QR session has expired');
    }
    
    const fiveMinutesBefore = new Date(qrSession.date.getTime() - 5 * 60000);
    if (now < fiveMinutesBefore) {
      console.log('[scanQR] Session not yet active');
      throw ApiError.badRequest('QR session is not yet active');
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { courses: true }
    });
    if (!student) {
      console.log('[scanQR] Student not found:', studentId);
      throw ApiError.notFound('Student not found');
    }
    
    console.log('[scanQR] Student courses:', student.courses.map(c => c.name));
    
    const matchedCourse = student.courses.find(c => c.name === qrSession.subject);
    if (!matchedCourse) {
      console.log('[scanQR] No matching course found for subject:', qrSession.subject);
      throw ApiError.badRequest('No matching course found for this QR session');
    }
    
    console.log('[scanQR] Course matched:', matchedCourse.name);
    
    try {
      const attendance = await prisma.attendance.create({
        data: {
          student_id: studentId,
          course_id: matchedCourse.id,
          date: qrSession.date,
          status: 'PRESENT',
          qrSessionId: sessionId,
        },
      });
      console.log('[scanQR] Attendance marked successfully:', attendance.id);
      return attendance;
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('[scanQR] Duplicate attendance blocked by unique constraint');
        throw ApiError.conflict('Attendance already marked for this session');
      }
      throw error;
    }
  }

  async requestEnrollment(studentId, courseId) {
    if (!courseId) {
      throw ApiError.badRequest('Missing courseId');
    }
    const existing = await prisma.enrollmentRequest.findFirst({
      where: { studentId, courseId, status: 'PENDING' }
    });
    if (existing) {
      throw ApiError.badRequest('Enrollment request already pending');
    }
    return prisma.enrollmentRequest.create({
      data: { studentId, courseId, status: 'PENDING' }
    });
  }

  async bookmarkAnnouncement(studentId, announcementId) {
    const existing = await prisma.announcementBookmark.findUnique({
      where: { userId_announcementId: { userId: studentId, announcementId } }
    });
    if (existing) {
      throw ApiError.badRequest('Already bookmarked');
    }
    await prisma.announcementBookmark.create({
      data: { userId: studentId, announcementId }
    });
    return true;
  }

  async unbookmarkAnnouncement(studentId, announcementId) {
    await prisma.announcementBookmark.delete({
      where: { userId_announcementId: { userId: studentId, announcementId } }
    });
    return true;
  }

  async getAnnouncements(studentId) {
    const studentWithCourses = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        courses: { select: { id: true } }
      }
    });
    if (!studentWithCourses) {
      throw ApiError.notFound('Student not found.');
    }
    const courseIds = studentWithCourses.courses.map(course => course.id);
    const bookmarks = await prisma.announcementBookmark.findMany({
      where: { userId: studentId },
      select: { announcementId: true }
    });
    const bookmarkedIds = new Set(bookmarks.map(b => b.announcementId));
    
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
    
    return announcements.map(a => ({
      ...a,
      className: a.course?.name,
      facultyName: a.faculty?.name,
      bookmarked: bookmarkedIds.has(a.id)
    }));
  }

  async getLeaveRequests(studentId) {
    return prisma.leaveRequest.findMany({
      where: { studentId },
      orderBy: { startDate: 'desc' }
    });
  }

  async createLeaveRequest(studentId, { startDate, endDate, reason, type, courseId }) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      throw ApiError.badRequest('Selected course does not exist.');
    }
    
    const enrolled = await prisma.course.findFirst({
      where: {
        id: courseId,
        students: { some: { id: studentId } }
      }
    });
    if (!enrolled) {
      throw ApiError.badRequest('You are not enrolled in the selected course.');
    }

    return prisma.leaveRequest.create({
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
  }

  async updateProfile(studentId, studentData) {
    if (!studentData) {
      throw ApiError.badRequest('Student data is required');
    }
    return prisma.student.update({
      where: { id: studentId },
      data: {
        name: studentData.name,
        email: studentData.email,
        semester: parseInt(studentData.semester),
        admissionYear: parseInt(studentData.admissionYear),
        rollNumber: studentData.rollNumber,
        phoneNumber: studentData.phoneNumber
      }
    });
  }

  async getCourses(studentId) {
    return prisma.course.findMany({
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
  }

  async getAttendance(studentId, { skip, take }) {
    const where = { student_id: studentId };

    const [attendance, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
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
        },
        skip,
        take,
      }),
      prisma.attendance.count({ where }),
    ]);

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

    return { formattedAttendance, total };
  }

  async getScanHistory(studentId, { skip, take }) {
    const where = { student_id: studentId };

    const [scanHistory, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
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
        },
        skip,
        take,
      }),
      prisma.attendance.count({ where }),
    ]);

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

    return { formattedScanHistory, total };
  }

  async getUpcomingClasses(studentId) {
    const studentCourses = await prisma.course.findMany({
      where: {
        students: {
          some: {
            id: studentId
          }
        }
      },
      select: {
        id: true
      }
    });

    const courseIds = studentCourses.map(course => course.id);

    return prisma.qRSession.findMany({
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
  }

  async getAnalytics(studentId) {
    const [total, present, absent, late] = await Promise.all([
      prisma.attendance.count({ where: { student_id: studentId } }),
      prisma.attendance.count({ where: { student_id: studentId, status: 'PRESENT' } }),
      prisma.attendance.count({ where: { student_id: studentId, status: 'ABSENT' } }),
      prisma.attendance.count({ where: { student_id: studentId, status: 'LATE' } }),
    ]);
    const overallAttendance = total > 0 ? Math.round((present / total) * 100) : 0;

    const courseGroups = await prisma.attendance.groupBy({
      by: ['course_id'],
      where: { student_id: studentId },
      _count: { id: true },
    });

    const coursePresent = await prisma.attendance.groupBy({
      by: ['course_id'],
      where: { student_id: studentId, status: 'PRESENT' },
      _count: { id: true },
    });

    const courseAbsent = await prisma.attendance.groupBy({
      by: ['course_id'],
      where: { student_id: studentId, status: 'ABSENT' },
      _count: { id: true },
    });

    const courseLate = await prisma.attendance.groupBy({
      by: ['course_id'],
      where: { student_id: studentId, status: 'LATE' },
      _count: { id: true },
    });

    const courseIds = courseGroups.map(g => g.course_id);
    const courseInfo = await prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, name: true, code: true },
    });
    const courseMap = Object.fromEntries(courseInfo.map(c => [c.id, c]));
    const presentMap = Object.fromEntries(coursePresent.map(g => [g.course_id, g._count.id]));
    const absentMap = Object.fromEntries(courseAbsent.map(g => [g.course_id, g._count.id]));
    const lateMap = Object.fromEntries(courseLate.map(g => [g.course_id, g._count.id]));

    const courses = courseGroups.map(g => {
      const info = courseMap[g.course_id] || {};
      const cTotal = g._count.id;
      const cPresent = presentMap[g.course_id] || 0;
      return {
        name: info.name || '',
        code: info.code || g.course_id,
        total: cTotal,
        present: cPresent,
        absent: absentMap[g.course_id] || 0,
        late: lateMap[g.course_id] || 0,
        attendance: cTotal > 0 ? Math.round((cPresent / cTotal) * 100) : 0,
      };
    });

    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthStr = monthStart.toLocaleString('default', { month: 'short' });

      const [monthTotal, monthPresent] = await Promise.all([
        prisma.attendance.count({
          where: { student_id: studentId, date: { gte: monthStart, lt: monthEnd } },
        }),
        prisma.attendance.count({
          where: { student_id: studentId, status: 'PRESENT', date: { gte: monthStart, lt: monthEnd } },
        }),
      ]);

      monthlyData.push({
        month: monthStr,
        attendance: monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0,
      });
    }

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const attendanceByDay = days.map(day => ({ day, attendance: 0 }));
    try {
      const dayStats = await prisma.$queryRaw`
        SELECT EXTRACT(DOW FROM date) as dow,
               COUNT(*) as total,
               COUNT(*) FILTER (WHERE status = 'PRESENT') as present
        FROM attendance
        WHERE student_id = ${studentId}::uuid
        GROUP BY EXTRACT(DOW FROM date)
      `;
      for (const row of dayStats) {
        const idx = Number(row.dow);
        if (idx >= 0 && idx < 7) {
          const t = Number(row.total);
          const p = Number(row.present);
          attendanceByDay[idx].attendance = t > 0 ? Math.round((p / t) * 100) : 0;
        }
      }
    } catch (rawErr) {
      console.error('[getAnalytics] Day-of-week query failed, skipping:', rawErr.message);
    }

    return {
      overallAttendance,
      present,
      absent,
      late,
      courses,
      monthlyData,
      attendanceByDay,
    };
  }

  async getExportScanHistory(studentId) {
    const scanHistory = await prisma.attendance.findMany({
      where: {
        student_id: studentId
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

    return scanHistory.map(record => ({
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
  }
}

module.exports = new StudentService();
