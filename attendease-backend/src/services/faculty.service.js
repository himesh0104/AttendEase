const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');

function calculateAttendancePercentage(records) {
  const present = records.filter(r => r.status === 'PRESENT').length;
  const total = records.length;
  return total > 0 ? Math.round((present / total) * 100) : 0;
}

const facultyService = {
  async getProfile(facultyId) {
    const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
    if (!faculty) throw ApiError.notFound('Faculty not found');
    return faculty;
  },

  async updateProfile(facultyId, data) {
    const { name, email, department, phone, office, notificationPreferences } = data;
    return await prisma.faculty.update({
      where: { id: facultyId },
      data: { name, email, department, phone, office, notificationPreferences }
    });
  },

  async getClasses(facultyId) {
    return await prisma.course.findMany({
      where: { faculty_id: facultyId },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });
  },

  async getClassById(facultyId, id) {
    const course = await prisma.course.findFirst({
      where: { id, faculty_id: facultyId },
      include: {
        students: {
          select: {
            id: true,
            name: true,
            roll_number: true,
            semester: true
          }
        }
      }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    return course;
  },

  async createClass(facultyId, data) {
    const { name, code, semester } = data;
    const existingCourse = await prisma.course.findUnique({
      where: { code }
    });
    if (existingCourse) {
      throw ApiError.badRequest('Course code already exists');
    }
    
    return await prisma.course.create({
      data: {
        name,
        code,
        semester: parseInt(semester),
        faculty_id: facultyId
      }
    });
  },

  async updateClass(facultyId, id, data) {
    const { name, code, semester } = data;
    const existingCourse = await prisma.course.findFirst({
      where: { id, faculty_id: facultyId }
    });
    if (!existingCourse) {
      throw ApiError.notFound('Class not found');
    }
    
    if (code && code !== existingCourse.code) {
      const codeExists = await prisma.course.findFirst({
        where: { code, id: { not: id } }
      });
      if (codeExists) {
        throw ApiError.badRequest('Course code already exists');
      }
    }
    
    return await prisma.course.update({
      where: { id },
      data: {
        name: name || existingCourse.name,
        code: code || existingCourse.code,
        semester: semester ? parseInt(semester) : existingCourse.semester
      }
    });
  },

  async deleteClass(facultyId, id) {
    const course = await prisma.course.findFirst({
      where: { id, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    
    await prisma.attendance.deleteMany({
      where: { course_id: id }
    });
    
    await prisma.course.delete({
      where: { id }
    });
  },

  async getClassAttendance(facultyId, filters, pagination) {
    const { date, classId, studentId } = filters;
    const { skip, take } = pagination;
    
    let whereClause = {};
    
    const facultyCourses = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      select: { id: true }
    });
    const courseIds = facultyCourses.map(c => c.id);
    
    whereClause.course_id = { in: courseIds };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      whereClause.date = {
        gte: startDate,
        lt: endDate
      };
    }
    
    if (classId) {
      whereClause.course_id = classId;
    }
    
    if (studentId) {
      whereClause.student_id = studentId;
    }
    
    const [attendanceRecords, total] = await Promise.all([
      prisma.attendance.findMany({
        where: whereClause,
        include: {
          students: {
            select: {
              id: true,
              name: true,
              roll_number: true,
              email: true
            }
          },
          courses: {
            select: {
              id: true,
              name: true,
              code: true
            }
          }
        },
        orderBy: [
          { date: 'desc' },
          { courses: { name: 'asc' } },
          { students: { name: 'asc' } }
        ],
        skip,
        take,
      }),
      prisma.attendance.count({ where: whereClause })
    ]);
    
    const transformedRecords = attendanceRecords.map(record => ({
      id: record.id,
      date: record.date.toISOString().split('T')[0],
      class: record.courses.code,
      className: record.courses.name,
      studentId: record.students.roll_number || record.students.id,
      studentName: record.students.name,
      status: record.status,
      courseId: record.course_id,
      studentEmail: record.students.email
    }));
    
    return { records: transformedRecords, total };
  },

  async exportAttendance(facultyId, query) {
    const { format = 'csv', date, classId, studentId } = query;
    let whereClause = {};
    
    const facultyCourses = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      select: { id: true }
    });
    const courseIds = facultyCourses.map(c => c.id);
    
    whereClause.course_id = { in: courseIds };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      whereClause.date = {
        gte: startDate,
        lt: endDate
      };
    }
    
    if (classId) {
      whereClause.course_id = classId;
    }
    
    if (studentId) {
      whereClause.student_id = studentId;
    }
    
    const attendanceRecords = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        students: {
          select: {
            id: true,
            name: true,
            roll_number: true,
            email: true
          }
        },
        courses: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      },
      orderBy: [
        { date: 'desc' },
        { courses: { name: 'asc' } },
        { students: { name: 'asc' } }
      ]
    });
    
    const exportData = attendanceRecords.map(record => ({
      Date: record.date.toISOString().split('T')[0],
      'Class Code': record.courses.code,
      'Class Name': record.courses.name,
      'Student ID': record.students.roll_number || record.students.id,
      'Student Name': record.students.name,
      'Student Email': record.students.email,
      'Status': record.status
    }));
    
    if (format === 'csv') {
      const csvHeaders = Object.keys(exportData[0] || {}).join(',');
      const csvRows = exportData.map(row => 
        Object.values(row).map(value => `"${value}"`).join(',')
      );
      return { format: 'csv', content: [csvHeaders, ...csvRows].join('\n') };
    } else {
      return { format, data: exportData };
    }
  },

  async getAnnouncements(facultyId) {
    return await prisma.announcement.findMany({
      where: { facultyId: facultyId },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async createAnnouncement(facultyId, data) {
    const { title, message, classId, priority = 'normal' } = data;
    
    if (classId && classId !== 'all') {
      const course = await prisma.course.findFirst({
        where: { id: classId, faculty_id: facultyId }
      });
      
      if (!course) {
        throw ApiError.forbidden('Not authorized to create announcement for this class');
      }
    }
    
    return await prisma.announcement.create({
      data: {
        title,
        content: message,
        priority,
        facultyId: facultyId,
        courseId: classId && classId !== 'all' ? classId : null
      },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    });
  },

  async deleteAnnouncement(facultyId, id) {
    const announcement = await prisma.announcement.findFirst({
      where: { id, facultyId: facultyId }
    });
    
    if (!announcement) {
      throw ApiError.notFound('Announcement not found or not authorized');
    }
    
    await prisma.announcement.delete({
      where: { id }
    });
  },

  async getAnalytics(facultyId) {
    const classes = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      select: { id: true, name: true, code: true },
    });
    const courseIds = classes.map(c => c.id);

    if (courseIds.length === 0) {
      return { overallAttendance: 0, classAnalytics: [], monthlyData: [], totalClasses: 0, averageAttendance: 0, defaulterCount: 0 };
    }

    const courseStudentStats = await prisma.attendance.groupBy({
      by: ['course_id', 'student_id', 'status'],
      where: { course_id: { in: courseIds } },
      _count: { id: true },
    });

    const courseStudentMap = {};
    for (const row of courseStudentStats) {
      if (!courseStudentMap[row.course_id]) courseStudentMap[row.course_id] = {};
      if (!courseStudentMap[row.course_id][row.student_id]) {
        courseStudentMap[row.course_id][row.student_id] = { present: 0, absent: 0, late: 0, total: 0 };
      }
      const entry = courseStudentMap[row.course_id][row.student_id];
      const count = row._count.id;
      entry.total += count;
      if (row.status === 'PRESENT') entry.present += count;
      else if (row.status === 'ABSENT') entry.absent += count;
      else if (row.status === 'LATE') entry.late += count;
    }

    const allStudentIds = [...new Set(courseStudentStats.map(r => r.student_id))];
    const studentInfo = allStudentIds.length > 0
      ? await prisma.student.findMany({
          where: { id: { in: allStudentIds } },
          select: { id: true, name: true, email: true },
        })
      : [];
    const studentMap = Object.fromEntries(studentInfo.map(s => [s.id, s]));

    const defaulterIds = new Set();
    const classAnalytics = classes.map(cls => {
      const studentsData = courseStudentMap[cls.id] || {};
      const studentStats = Object.entries(studentsData).map(([sid, stats]) => {
        const pct = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
        if (stats.total > 0 && pct < 75) defaulterIds.add(sid);
        const info = studentMap[sid] || {};
        return { id: sid, name: info.name || 'Unknown', email: info.email || '', ...stats, attendance: pct };
      });
      const avgAttendance = studentStats.length > 0
        ? Math.round(studentStats.reduce((sum, s) => sum + s.attendance, 0) / studentStats.length)
        : 0;
      const totalSessions = studentStats.reduce((max, s) => Math.max(max, s.total), 0);
      return { id: cls.id, name: cls.name, code: cls.code, totalSessions, avgAttendance, students: studentStats };
    });

    const allStudentPcts = classAnalytics.flatMap(c => c.students.map(s => s.attendance));
    const overallAttendance = allStudentPcts.length > 0
      ? Math.round(allStudentPcts.reduce((a, b) => a + b, 0) / allStudentPcts.length)
      : 0;

    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const [monthTotal, monthPresent] = await Promise.all([
        prisma.attendance.count({ where: { course_id: { in: courseIds }, date: { gte: monthStart, lt: monthEnd } } }),
        prisma.attendance.count({ where: { course_id: { in: courseIds }, status: 'PRESENT', date: { gte: monthStart, lt: monthEnd } } }),
      ]);
      monthlyData.push({
        month: monthStart.toLocaleString('default', { month: 'short' }),
        attendance: monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0,
      });
    }

    return {
      overallAttendance,
      classAnalytics,
      monthlyData,
      totalClasses: classAnalytics.length,
      averageAttendance: overallAttendance,
      defaulterCount: defaulterIds.size,
    };
  },

  async getDefaulters(facultyId) {
    const facultyCourses = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      select: { id: true }
    });
    const courseIds = facultyCourses.map(c => c.id);
    if (courseIds.length === 0) {
      return [];
    }
    const courses = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      include: {
        students: {
          include: {
            attendance: {
              where: {
                course_id: { in: courseIds }
              }
            }
          }
        }
      }
    });
    const defaulters = [];
    for (const course of courses) {
      for (const student of course.students) {
        const attendanceCount = student.attendance.length;
        const attendancePercentage = calculateAttendancePercentage(student.attendance);
        const presentCount = student.attendance.filter(a => a.status === 'PRESENT').length;
        if (attendanceCount > 0 && attendancePercentage < 75) {
          defaulters.push({
            studentId: student.id,
            studentName: student.name,
            rollNumber: student.rollNumber,
            email: student.email,
            courseId: course.id,
            courseName: course.name,
            courseCode: course.code,
            attendancePercentage,
            totalClasses: attendanceCount,
            presentClasses: presentCount,
            missedClasses: attendanceCount - presentCount
          });
        }
      }
    }
    return defaulters;
  },

  async notifyDefaulter(facultyId, studentId, classId) {
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.forbidden('Not authorized to notify this student');
    }
    return { success: true, message: 'Notification sent successfully' };
  },

  async notifyAllDefaulters(facultyId) {
    const defaulters = await this.getDefaulters(facultyId);
    return { success: true, message: 'Notifications sent to all defaulters' };
  },

  async getLeaveRequests(facultyId) {
    return await prisma.leaveRequest.findMany({
      where: {
        course: {
          faculty_id: facultyId
        }
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            roll_number: true,
            email: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      },
      orderBy: [
        { createdAt: 'desc' }
      ]
    });
  },

  async updateLeaveRequestStatus(facultyId, id, status) {
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { course: true }
    });
    
    if (!leaveRequest) {
      throw ApiError.notFound('Leave request not found');
    }
    
    const facultyCourse = await prisma.course.findFirst({
      where: {
        id: leaveRequest.course_id,
        faculty_id: facultyId
      }
    });
    
    if (!facultyCourse) {
      throw ApiError.forbidden('Not authorized to update this leave request');
    }
    
    return await prisma.leaveRequest.update({
      where: { id },
      data: { status },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            roll_number: true,
            email: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    });
  },

  async createLeaveRequest(facultyId, data) {
    const { studentId, courseId, reason, startDate, endDate } = data;
    
    const course = await prisma.course.findFirst({
      where: { id: courseId, faculty_id: facultyId }
    });
    
    if (!course) {
      throw ApiError.forbidden('Not authorized to create leave request for this course');
    }
    
    return await prisma.leaveRequest.create({
      data: {
        studentId,
        courseId,
        reason,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'PENDING'
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            roll_number: true,
            email: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    });
  },

  async deleteLeaveRequest(facultyId, id) {
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { course: true }
    });
    
    if (!leaveRequest) {
      throw ApiError.notFound('Leave request not found');
    }
    
    const facultyCourse = await prisma.course.findFirst({
      where: {
        id: leaveRequest.course_id,
        faculty_id: facultyId
      }
    });
    
    if (!facultyCourse) {
      throw ApiError.forbidden('Not authorized to delete this leave request');
    }
    
    await prisma.leaveRequest.delete({
      where: { id }
    });
  },

  async getEnrollmentRequests(facultyId) {
    const courses = await prisma.course.findMany({
      where: { faculty_id: facultyId },
      select: { id: true }
    });
    const courseIds = courses.map(c => c.id);
    
    return await prisma.enrollmentRequest.findMany({
      where: {
        courseId: { in: courseIds },
        status: 'PENDING',
      },
      include: {
        student: { select: { id: true, name: true, email: true, enrollment_number: true } },
        course: { select: { id: true, name: true, code: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  },

  async approveEnrollmentRequest(requestId) {
    const request = await prisma.enrollmentRequest.findUnique({ where: { id: requestId } });
    if (!request) throw ApiError.notFound('Request not found');
    if (request.status !== 'PENDING') throw ApiError.badRequest('Request already processed');
    
    await prisma.course.update({
      where: { id: request.courseId },
      data: {
        students: { connect: { id: request.studentId } }
      }
    });
    
    await prisma.enrollmentRequest.update({
      where: { id: requestId },
      data: { status: 'APPROVED' }
    });
  },

  async rejectEnrollmentRequest(requestId) {
    const request = await prisma.enrollmentRequest.findUnique({ where: { id: requestId } });
    if (!request) throw ApiError.notFound('Request not found');
    if (request.status !== 'PENDING') throw ApiError.badRequest('Request already processed');
    
    await prisma.enrollmentRequest.update({
      where: { id: requestId },
      data: { status: 'REJECTED' }
    });
  },

  async scheduleClass(facultyId, data) {
    const { courseId, date, time, duration, room, topic } = data;
    
    if (!courseId || !date || !time || !duration) {
      throw ApiError.badRequest('Missing required fields');
    }
    
    const course = await prisma.course.findFirst({
      where: { id: courseId, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.notFound('Course not found');
    }
    
    const scheduledDateTime = new Date(`${date}T${time}`);
    const expiresAt = new Date(scheduledDateTime.getTime() + duration * 60000);
    
    return await prisma.qRSession.create({
      data: {
        facultyId: facultyId,
        subject: course.name,
        date: scheduledDateTime,
        time: time,
        expiresAt,
        topic: topic || null,
        courseId: courseId
      },
      include: {
        faculty: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  },

  async getScheduledClasses(facultyId) {
    return await prisma.qRSession.findMany({
      where: { facultyId: facultyId },
      orderBy: { date: 'desc' },
      include: {
        faculty: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  },

  async deleteScheduledClass(facultyId, id) {
    const session = await prisma.qRSession.findUnique({ where: { id } });
    if (!session || session.facultyId !== facultyId) {
      throw ApiError.notFound('Scheduled class not found or not authorized');
    }
    await prisma.qRSession.delete({ where: { id } });
  },

  async changePassword(facultyId, currentPassword, newPassword) {
    const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
    if (!faculty) throw ApiError.notFound('Faculty not found');
    
    const isMatch = await bcrypt.compare(currentPassword, faculty.password);
    if (!isMatch) throw ApiError.badRequest('Current password is incorrect');
    
    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.faculty.update({ where: { id: facultyId }, data: { password: hashed } });
  },

  async createQRSession(facultyId, classId, duration) {
    if (!classId || !duration) {
      throw ApiError.badRequest('Missing required fields');
    }
    
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    
    const now = new Date();
    const expiresAt = new Date(now.getTime() + duration * 60000);
    
    const qrSession = await prisma.qRSession.create({
      data: {
        subject: course.name,
        date: now,
        time: now.toLocaleTimeString(),
        expiresAt,
        facultyId: facultyId,
        courseId: classId
      },
    });
    
    const qrCodeUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/scan/${qrSession.id}`;
    
    return {
      qrCodeUrl,
      sessionId: qrSession.id,
      expiresAt: qrSession.expiresAt,
      duration
    };
  },

  async getStudentsForClass(facultyId, classId) {
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId },
      include: {
        students: {
          select: {
            id: true,
            name: true,
            email: true,
            roll_number: true,
            semester: true
          }
        }
      }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    return course.students;
  },

  async getStudentAttendance(facultyId, classId, studentId, date) {
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    
    let whereClause = {
      course_id: classId,
      student_id: studentId
    };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      whereClause.date = {
        gte: startDate,
        lt: endDate
      };
    }
    
    return await prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: 'desc' },
      include: {
        students: {
          select: {
            id: true,
            name: true,
            email: true,
            roll_number: true
          }
        },
        courses: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    });
  },

  async exportStudentAttendance(facultyId, classId, studentId, format = 'csv', date) {
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      throw ApiError.notFound('Class not found');
    }
    
    let whereClause = {
      course_id: classId,
      student_id: studentId
    };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      whereClause.date = {
        gte: startDate,
        lt: endDate
      };
    }
    
    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: 'desc' },
      include: {
        students: {
          select: {
            name: true,
            email: true,
            roll_number: true
          }
        },
        courses: {
          select: {
            name: true,
            code: true
          }
        }
      }
    });
    
    if (format === 'csv') {
      const csvData = [
        ['Date', 'Status', 'Student Name', 'Student Email', 'Roll Number', 'Course', 'Course Code'],
        ...attendance.map(record => [
          record.date ? new Date(record.date).toLocaleDateString() : '',
          record.status || '',
          record.students?.name || '',
          record.students?.email || '',
          record.students?.roll_number || '',
          record.courses?.name || '',
          record.courses?.code || ''
        ])
      ].map(row => row.join(',')).join('\n');
      
      return { 
        format: 'csv', 
        data: csvData, 
        fileName: `student-attendance-${studentId}-${new Date().toISOString().split('T')[0]}.csv` 
      };
    } else {
      return { format: 'json', data: attendance };
    }
  },

  async getClassHistory(facultyId, viewType = 'week', period) {
    let startDate, endDate;
    
    if (viewType === 'week') {
      if (period) {
        startDate = new Date(period);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);
      } else {
        startDate = new Date();
        startDate.setDate(startDate.getDate() - startDate.getDay());
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);
      }
    } else if (viewType === 'month') {
      if (period) {
        const [year, month] = period.split('-');
        startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
        endDate = new Date(parseInt(year), parseInt(month), 0);
      } else {
        startDate = new Date();
        startDate.setDate(1);
        endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      }
    }
    
    if (isNaN(startDate) || isNaN(endDate)) {
      throw ApiError.badRequest('Invalid date range');
    }
    
    const classHistory = await prisma.course.findMany({
      where: {
        faculty_id: facultyId,
        created_at: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { created_at: 'desc' }
    });
    
    const scheduledClasses = await prisma.qRSession.findMany({
      where: {
        facultyId: facultyId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { date: 'desc' }
    });
    
    const qrSessions = await prisma.qRSession.findMany({
      where: {
        facultyId: facultyId,
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return {
      classHistory,
      scheduledClasses,
      qrSessions,
      period: { startDate, endDate, viewType }
    };
  },

  async exportClassHistory(facultyId, query) {
    const { format = 'csv', viewType = 'week', period, filterType = 'all' } = query;
    const history = await this.getClassHistory(facultyId, viewType, period);
    
    if (format === 'csv') {
      let csvData = [['Type', 'Name/Title', 'Date', 'Time', 'Status', 'Details']];
      
      if (filterType === 'all' || filterType === 'classes') {
        history.classHistory.forEach(record => {
          csvData.push([
            'Class Created',
            record.name,
            new Date(record.created_at).toLocaleDateString(), // using created_at based on original
            new Date(record.created_at).toLocaleTimeString(),
            'completed',
            `Code: ${record.code}`
          ]);
        });
      }
      
      if (filterType === 'all' || filterType === 'scheduled') {
        history.scheduledClasses.forEach(record => {
          csvData.push([
            'Class Scheduled',
            record.subject,
            new Date(record.date).toLocaleDateString(),
            record.time,
            'completed',
            `Room: ${record.topic || 'TBD'}`
          ]);
        });
      }
      
      if (filterType === 'all' || filterType === 'qr') {
        history.qrSessions.forEach(record => {
          csvData.push([
            'QR Session',
            record.subject,
            new Date(record.createdAt).toLocaleDateString(), // qrSession has createdAt
            record.time,
            'completed',
            `Duration: ${record.expiresAt ? Math.round((new Date(record.expiresAt) - new Date(record.createdAt)) / 60000) : 'N/A'}min`
          ]);
        });
      }
      
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      
      return { 
        format: 'csv', 
        data: csvContent, 
        fileName: `class-history-${viewType}-${new Date().toISOString().split('T')[0]}.csv` 
      };
    } else {
      return { 
        format: 'json', 
        data: { 
          classHistory: history.classHistory, 
          scheduledClasses: history.scheduledClasses, 
          qrSessions: history.qrSessions 
        } 
      };
    }
  }
};

module.exports = facultyService;
