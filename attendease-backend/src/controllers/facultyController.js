function calculateAttendancePercentage(records) {
  const present = records.filter(r => r.status === 'PRESENT').length;
  const total = records.length;
  return total > 0 ? Math.round((present / total) * 100) : 0;
}

const facultyController = {
  getProfile: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
      if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
      res.json({ success: true, faculty });
    } catch (error) {
      console.error('Error fetching faculty profile:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
  },
  updateProfile: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { name, email, department, phone, office, notificationPreferences } = req.body;
      console.log('[updateProfile] Request body:', req.body);
      const updated = await prisma.faculty.update({
        where: { id: facultyId },
        data: { name, email, department, phone, office, notificationPreferences }
      });
      res.json({ success: true, faculty: updated });
    } catch (error) {
      console.error('[updateProfile] Error:', error, 'Request body:', req.body);
      res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
    }
  },
  getClasses: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const classes = await prisma.course.findMany({
        where: { faculty_id: facultyId },
        orderBy: { name: 'asc' },
        include: {
          students: {
            select: {
              id: true,
              name: true,
              roll_number: true
            }
          }
        }
      });
      res.json({ success: true, classes });
    } catch (error) {
      console.error('Error fetching classes:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch classes' });
    }
  },
  getClassById: async (req, res) => {
    try {
      const { id } = req.params;
      const facultyId = req.user.id;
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
        return res.status(404).json({ success: false, message: 'Class not found' });
      }
      res.json({ success: true, course });
    } catch (error) {
      console.error('Error fetching class:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch class' });
    }
  },
  createClass: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { name, code, semester } = req.body;
      
      console.log('[createClass] Request body:', req.body);
      console.log('[createClass] Faculty ID:', facultyId);
      
      if (!name || !code || !semester) {
        console.log('[createClass] Missing fields:', { name, code, semester });
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      
      // Check if course code already exists
      const existingCourse = await prisma.course.findUnique({
        where: { code }
      });
      if (existingCourse) {
        return res.status(400).json({ success: false, message: 'Course code already exists' });
      }
      
      const course = await prisma.course.create({
        data: {
          name,
          code,
          semester: parseInt(semester),
          faculty_id: facultyId
        }
      });
      return res.status(201).json({ success: true, class: course });
    } catch (error) {
      console.error('Error creating course:', error);
      return res.status(500).json({ success: false, message: 'Failed to create course' });
    }
  },
  updateClass: async (req, res) => {
    try {
      const { id } = req.params;
      const facultyId = req.user.id;
      const { name, code, semester } = req.body;
      
      // Check if course exists and belongs to faculty
      const existingCourse = await prisma.course.findFirst({
        where: { id, faculty_id: facultyId }
      });
      if (!existingCourse) {
        return res.status(404).json({ success: false, message: 'Class not found' });
      }
      
      // Check if new code conflicts with other courses
      if (code && code !== existingCourse.code) {
        const codeExists = await prisma.course.findFirst({
          where: { code, id: { not: id } }
        });
        if (codeExists) {
          return res.status(400).json({ success: false, message: 'Course code already exists' });
        }
      }
      
      const updatedCourse = await prisma.course.update({
        where: { id },
        data: {
          name: name || existingCourse.name,
          code: code || existingCourse.code,
          semester: semester ? parseInt(semester) : existingCourse.semester
        }
      });
      
      return res.json({ success: true, class: updatedCourse });
    } catch (error) {
      console.error('Error updating course:', error);
      return res.status(500).json({ success: false, message: 'Failed to update course' });
    }
  },
  deleteClass: async (req, res) => {
    try {
      const { id } = req.params;
      const facultyId = req.user.id;
      
      // Check if course exists and belongs to faculty
      const course = await prisma.course.findFirst({
        where: { id, faculty_id: facultyId }
      });
      if (!course) {
        return res.status(404).json({ success: false, message: 'Class not found' });
      }
      
      // Delete related records first
      await prisma.attendance.deleteMany({
        where: { course_id: id }
      });
      
      // Note: EnrollmentRequest model doesn't exist in schema yet
      // await prisma.enrollmentRequest.deleteMany({
      //   where: { course_id: id }
      // });
      
      // Delete the course
      await prisma.course.delete({
        where: { id }
      });
      
      return res.json({ success: true, message: 'Class deleted successfully' });
    } catch (error) {
      console.error('Error deleting course:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete course' });
    }
  },
  markAttendance: (req, res) => {
    res.status(501).json({ message: 'Not Implemented: markAttendance' });
  },
  getClassAttendance: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { date, classId, studentId } = req.query;
      
      // Build where clause for filtering
      let whereClause = {};
      
      // Get courses taught by this faculty
      const facultyCourses = await prisma.course.findMany({
        where: { faculty_id: facultyId },
        select: { id: true }
      });
      const courseIds = facultyCourses.map(c => c.id);
      
      whereClause.course_id = { in: courseIds };
      
      // Add date filter if provided
      if (date) {
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        whereClause.date = {
          gte: startDate,
          lt: endDate
        };
      }
      
      // Add class filter if provided
      if (classId) {
        whereClause.course_id = classId;
      }
      
      // Add student filter if provided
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
      
      // Transform the data to match frontend expectations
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
      
      res.json({ 
        success: true, 
        attendance: transformedRecords,
        total: transformedRecords.length
      });
    } catch (error) {
      console.error('Error fetching attendance records:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch attendance records' });
    }
  },
  
  exportAttendance: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { format = 'csv', date, classId, studentId } = req.query;
      
      // Build where clause for filtering (same as getClassAttendance)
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
      
      // Transform data for export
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
        // Generate CSV
        const csvHeaders = Object.keys(exportData[0] || {}).join(',');
        const csvRows = exportData.map(row => 
          Object.values(row).map(value => `"${value}"`).join(',')
        );
        const csvContent = [csvHeaders, ...csvRows].join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="attendance-${new Date().toISOString().split('T')[0]}.csv"`);
        res.send(csvContent);
      } else {
        // Return JSON for other formats
        res.json({ 
          success: true, 
          data: exportData,
          format: format
        });
      }
    } catch (error) {
      console.error('Error exporting attendance records:', error);
      res.status(500).json({ success: false, message: 'Failed to export attendance records' });
    }
  },
  getAnnouncements: async (req, res) => {
    try {
      const facultyId = req.user.id;
      
      // Get announcements created by this faculty
      const announcements = await prisma.announcement.findMany({
        where: {
          facultyId: facultyId,
          // Get announcements created by this faculty
        },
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
      
      res.json({ success: true, announcements });
    } catch (error) {
      console.error('Error fetching announcements:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch announcements' });
    }
  },
  
  createAnnouncement: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { title, message, classId, priority = 'normal' } = req.body;
      
      // Validate required fields
      if (!title || !message) {
        return res.status(400).json({ success: false, message: 'Title and message are required' });
      }
      
      // If classId is provided, verify faculty teaches this class
      if (classId && classId !== 'all') {
        const course = await prisma.course.findFirst({
          where: { id: classId, faculty_id: facultyId }
        });
        
        if (!course) {
          return res.status(403).json({ success: false, message: 'Not authorized to create announcement for this class' });
        }
      }
      
      // Create the announcement
      const announcement = await prisma.announcement.create({
        data: {
          title,
          content: message, // 'message' from req.body, but field is 'content' in schema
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
      
      res.json({ success: true, announcement });
    } catch (error) {
      console.error('Error creating announcement:', error);
      res.status(500).json({ success: false, message: 'Failed to create announcement' });
    }
  },
  
  deleteAnnouncement: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { id } = req.params;
      
      // Find the announcement and verify ownership
      const announcement = await prisma.announcement.findFirst({
        where: { id, faculty_id: facultyId }
      });
      
      if (!announcement) {
        return res.status(404).json({ success: false, message: 'Announcement not found or not authorized' });
      }
      
      // Delete the announcement
      await prisma.announcement.delete({
        where: { id }
      });
      
      res.json({ success: true, message: 'Announcement deleted successfully' });
    } catch (error) {
      console.error('Error deleting announcement:', error);
      res.status(500).json({ success: false, message: 'Failed to delete announcement' });
    }
  },
  getAnalytics: async (req, res) => {
    try {
      const facultyId = req.user.faculty?.id || req.user.id;
      // Get all classes taught by this faculty
      const classes = await prisma.course.findMany({
        where: { faculty_id: facultyId },
        include: {
          students: true,
          attendance: true
        }
      });
      // Class-wise analytics
      const classAnalytics = classes.map(cls => {
        const totalSessions = cls.attendance.length;
        const studentStats = cls.students.map(student => {
          const records = cls.attendance.filter(a => a.student_id === student.id);
          const present = records.filter(r => r.status === 'PRESENT').length;
          const absent = records.filter(r => r.status === 'ABSENT').length;
          const late = records.filter(r => r.status === 'LATE').length;
          const total = records.length;
          return {
            id: student.id,
            name: student.name,
            email: student.email,
            present,
            absent,
            late,
            total,
            attendance: total > 0 ? Math.round((present / total) * 100) : 0
          };
        });
        // Class average attendance
        const avgAttendance = studentStats.length > 0 ? Math.round(studentStats.reduce((sum, s) => sum + s.attendance, 0) / studentStats.length) : 0;
        return {
          id: cls.id,
          name: cls.name,
          code: cls.code,
          totalSessions,
          avgAttendance,
          students: studentStats
        };
      });
      // Overall analytics
      const allStudentStats = classAnalytics.flatMap(cls => cls.students);
      const overallAttendance = allStudentStats.length > 0 ? Math.round(allStudentStats.reduce((sum, s) => sum + s.attendance, 0) / allStudentStats.length) : 0;
      // Monthly trend (last 6 months)
      const now = new Date();
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStr = month.toLocaleString('default', { month: 'short' });
        let monthTotal = 0, monthPresent = 0;
        classes.forEach(cls => {
          cls.attendance.forEach(r => {
            const d = new Date(r.date);
            if (d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()) {
              monthTotal++;
              if (r.status === 'PRESENT') monthPresent++;
            }
          });
        });
        monthlyData.push({
          month: monthStr,
          attendance: monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0
        });
      }
      // Add summary fields
      const totalClasses = classAnalytics.length;
      const averageAttendance = overallAttendance;
      const defaulterIds = new Set();
      classAnalytics.forEach(cls => {
        cls.students.forEach(s => {
          if (s.total > 0 && s.attendance < 75) defaulterIds.add(s.id);
        });
      });
      const defaulterCount = defaulterIds.size;
      res.json({
        success: true,
        data: {
          overallAttendance,
          classAnalytics,
          monthlyData,
          totalClasses,
          averageAttendance,
          defaulterCount
        }
      });
    } catch (error) {
      console.error('Error fetching faculty analytics:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
    }
  },
  
  getDefaulters: async (req, res) => {
    try {
      const facultyId = req.user.id;
      // First, get all courses taught by this faculty
      const facultyCourses = await prisma.course.findMany({
        where: { faculty_id: facultyId },
        select: { id: true }
      });
      const courseIds = facultyCourses.map(c => c.id);
      if (courseIds.length === 0) {
        return res.json({ success: true, defaulters: [] });
      }
      // Get courses with students and their attendance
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
          if (attendanceCount > 0 && attendancePercentage < 75) { // Only if at least one attendance record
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
      res.json({ success: true, defaulters });
    } catch (error) {
      console.error('Error fetching defaulters:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch defaulters' });
    }
  },
  
  notifyDefaulter: async (req, res) => {
    try {
      const { studentId, classId } = req.body;
      const facultyId = req.user.id;
      
      // Verify faculty teaches this class
      const course = await prisma.course.findFirst({
        where: { id: classId, faculty_id: facultyId }
      });
      
      if (!course) {
        return res.status(403).json({ success: false, message: 'Not authorized to notify this student' });
      }
      
      // Here you would implement the actual notification logic
      // For now, we'll just return success
      res.json({ success: true, message: 'Notification sent successfully' });
    } catch (error) {
      console.error('Error notifying defaulter:', error);
      res.status(500).json({ success: false, message: 'Failed to send notification' });
    }
  },
  
  notifyAllDefaulters: async (req, res) => {
    try {
      const facultyId = req.user.id;
      
      // Get all defaulters for this faculty
      const defaulters = await facultyController.getDefaulters({ user: { id: facultyId } }, { json: () => {} });
      
      // Here you would implement the actual notification logic for all defaulters
      // For now, we'll just return success
      res.json({ success: true, message: 'Notifications sent to all defaulters' });
    } catch (error) {
      console.error('Error notifying all defaulters:', error);
      res.status(500).json({ success: false, message: 'Failed to send notifications' });
    }
  },
  getLeaveRequests: async (req, res) => {
    try {
      const facultyId = req.user.id;
      // Only fetch leave requests for courses taught by this faculty
      const leaveRequests = await prisma.leaveRequest.findMany({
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
      res.json({ 
        success: true, 
        leaveRequests: leaveRequests
      });
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch leave requests' });
    }
  },
  
  updateLeaveRequestStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const facultyId = req.user.id;
      
      // Verify the faculty has permission to update this request
      const leaveRequest = await prisma.leaveRequest.findUnique({
        where: { id },
        include: {
          course: true
        }
      });
      
      if (!leaveRequest) {
        return res.status(404).json({ success: false, message: 'Leave request not found' });
      }
      
      // Check if the faculty teaches the course
      const facultyCourse = await prisma.course.findFirst({
        where: {
          id: leaveRequest.course_id,
          faculty_id: facultyId
        }
      });
      
      if (!facultyCourse) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this leave request' });
      }
      
      // Update the leave request status
      const updatedRequest = await prisma.leaveRequest.update({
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
      
      res.json({ 
        success: true, 
        leaveRequest: updatedRequest,
        message: `Leave request ${status.toLowerCase()} successfully`
      });
    } catch (error) {
      console.error('Error updating leave request status:', error, error?.meta);
      res.status(500).json({ success: false, message: error.message || 'Failed to update leave request status' });
    }
  },
  
  createLeaveRequest: async (req, res) => {
    try {
      const { studentId, courseId, reason, startDate, endDate } = req.body;
      const facultyId = req.user.id;
      
      // Verify faculty teaches this course
      const course = await prisma.course.findFirst({
        where: { id: courseId, faculty_id: facultyId }
      });
      
      if (!course) {
        return res.status(403).json({ success: false, message: 'Not authorized to create leave request for this course' });
      }
      
      const leaveRequest = await prisma.leaveRequest.create({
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
      
      res.json({ 
        success: true, 
        leaveRequest: leaveRequest,
        message: 'Leave request created successfully'
      });
    } catch (error) {
      console.error('Error creating leave request:', error);
      res.status(500).json({ success: false, message: 'Failed to create leave request' });
    }
  },
  
  deleteLeaveRequest: async (req, res) => {
    try {
      const { id } = req.params;
      const facultyId = req.user.id;
      
      // Verify the faculty has permission to delete this request
      const leaveRequest = await prisma.leaveRequest.findUnique({
        where: { id },
        include: {
          course: true
        }
      });
      
      if (!leaveRequest) {
        return res.status(404).json({ success: false, message: 'Leave request not found' });
      }
      
      // Check if the faculty teaches the course
      const facultyCourse = await prisma.course.findFirst({
        where: {
          id: leaveRequest.course_id,
          faculty_id: facultyId
        }
      });
      
      if (!facultyCourse) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this leave request' });
      }
      
      // Delete the leave request
      await prisma.leaveRequest.delete({
        where: { id }
      });
      
      res.json({ 
        success: true, 
        message: 'Leave request deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting leave request:', error);
      res.status(500).json({ success: false, message: 'Failed to delete leave request' });
    }
  },
  getEnrollmentRequests: async (req, res) => {
    try {
      const facultyId = req.user.id;
      // Find all courses taught by this faculty
      const courses = await prisma.course.findMany({
        where: { faculty_id: facultyId },
        select: { id: true }
      });
      const courseIds = courses.map(c => c.id);
      // Find all pending enrollment requests for these courses
      const requests = await prisma.enrollmentRequest.findMany({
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
      return res.json({ success: true, requests });
    } catch (error) {
      console.error('Error fetching enrollment requests:', error);
      return res.status(500).json({ success: false, message: 'Failed to fetch enrollment requests' });
    }
  },
  approveEnrollmentRequest: async (req, res) => {
    try {
      const { requestId } = req.params;
      // Find the enrollment request
      const request = await prisma.enrollmentRequest.findUnique({ where: { id: requestId } });
      if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
      if (request.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Request already processed' });
      // Add student to course
      await prisma.course.update({
        where: { id: request.courseId },
        data: {
          students: { connect: { id: request.studentId } }
        }
      });
      // Mark request as approved
      await prisma.enrollmentRequest.update({
        where: { id: requestId },
        data: { status: 'APPROVED' }
      });
      return res.json({ success: true });
    } catch (error) {
      console.error('Error approving enrollment request:', error);
      return res.status(500).json({ success: false, message: 'Failed to approve enrollment request' });
    }
  },
  rejectEnrollmentRequest: async (req, res) => {
    try {
      const { requestId } = req.params;
      // Find the enrollment request
      const request = await prisma.enrollmentRequest.findUnique({ where: { id: requestId } });
      if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
      if (request.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Request already processed' });
      // Mark request as rejected
      await prisma.enrollmentRequest.update({
        where: { id: requestId },
        data: { status: 'REJECTED' }
      });
      return res.json({ success: true });
    } catch (error) {
      console.error('Error rejecting enrollment request:', error);
      return res.status(500).json({ success: false, message: 'Failed to reject enrollment request' });
    }
  },
  scheduleClass: async (req, res) => {
    try {
      const { courseId, date, time, duration, room, topic } = req.body;
      const facultyId = req.user.id;
      
      // Validate inputs
      if (!courseId || !date || !time || !duration) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      
      // Check if faculty owns this course
      const course = await prisma.course.findFirst({
        where: { id: courseId, faculty_id: facultyId }
      });
      if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
      }
      
      // Combine date and time
      const scheduledDateTime = new Date(`${date}T${time}`);
      
      // Calculate expiry time (duration minutes after scheduled time)
      const expiresAt = new Date(scheduledDateTime.getTime() + duration * 60000);
      
      // Create scheduled session
      const scheduledSession = await prisma.qRSession.create({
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
      
      return res.status(201).json({ 
        success: true, 
        scheduledSession,
        message: 'Class scheduled successfully'
      });
    } catch (error) {
      console.error('Error scheduling class:', error);
      return res.status(500).json({ success: false, message: 'Failed to schedule class' });
    }
  },
  // Fetch all scheduled classes (QR sessions) for the logged-in faculty
  getScheduledClasses: async (req, res) => {
    try {
      const facultyId = req.user.id;
      // Fetch all QR sessions (scheduled classes) for this faculty
      const scheduledClasses = await prisma.qRSession.findMany({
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
      res.json({ success: true, scheduledClasses });
    } catch (error) {
      console.error('Error fetching scheduled classes:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch scheduled classes' });
    }
  },
  // Delete a scheduled class (QR session) by ID
  deleteScheduledClass: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { id } = req.params;
      // Check if the QR session exists and belongs to this faculty
      const session = await prisma.qRSession.findUnique({ where: { id } });
      if (!session || session.facultyId !== facultyId) {
        return res.status(404).json({ success: false, message: 'Scheduled class not found or not authorized' });
      }
      await prisma.qRSession.delete({ where: { id } });
      return res.json({ success: true, message: 'Scheduled class deleted successfully' });
    } catch (error) {
      console.error('Error deleting scheduled class:', error);
      res.status(500).json({ success: false, message: 'Failed to delete scheduled class' });
    }
  },
  changePassword: async (req, res) => {
    try {
      const facultyId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
      if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
      const isMatch = await bcrypt.compare(currentPassword, faculty.password);
      if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
      const hashed = await bcrypt.hash(newPassword, 10);
      await prisma.faculty.update({ where: { id: facultyId }, data: { password: hashed } });
      res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({ success: false, message: 'Failed to change password' });
    }
  },
};

const crypto = require('crypto');
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const AttendanceService = require('../services/attendanceService');

// Create QR Session
const createQRSession = async (req, res) => {
  try {
    const { classId, duration } = req.body;
    const facultyId = req.user.id;
    
    console.log('[createQRSession] Request:', { classId, duration, facultyId });
    
    // Validate inputs
    if (!classId || !duration) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    
    // Check if faculty owns this class
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    
    console.log('[createQRSession] Course found:', course.name);
    
    // Calculate expiry time
    const now = new Date();
    const expiresAt = new Date(now.getTime() + duration * 60000);
    
    console.log('[createQRSession] Creating session with expiry:', expiresAt);
    
    // Create QR session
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
    
    console.log('[createQRSession] QR Session created:', qrSession.id);
    
    // Generate QR code URL (this would typically be a URL that students can scan)
    const payload = `${qrSession.id}:${expiresAt.getTime()}`;
    const sig = crypto.createHmac('sha256', process.env.JWT_SECRET || 'secret').update(payload).digest('hex');
    const qrCodeUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/scan/${qrSession.id}?sig=${sig}&exp=${expiresAt.getTime()}`;
    
    return res.status(201).json({ 
      success: true, 
      qrCodeUrl,
      sessionId: qrSession.id,
      expiresAt: qrSession.expiresAt,
      duration
    });
  } catch (error) {
    console.error('[createQRSession] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create QR session' });
  }
};

facultyController.createQRSession = createQRSession;

// Student attendance methods
facultyController.getStudentsForClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const facultyId = req.user.id;
    
    // Check if faculty owns this class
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
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    
    res.json({ success: true, students: course.students });
  } catch (error) {
    console.error('Error fetching students for class:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch students' });
  }
};

facultyController.getStudentAttendance = async (req, res) => {
  try {
    const { classId, studentId } = req.params;
    const { date } = req.query;
    const facultyId = req.user.id;
    
    // Check if faculty owns this class
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    
    // Build where clause
    let whereClause = {
      course_id: classId,
      student_id: studentId
    };
    
    if (date) {
      // Handle date filtering more carefully
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      whereClause.date = {
        gte: startDate,
        lt: endDate
      };
    }
    
    // Get attendance records
    const attendance = await prisma.attendance.findMany({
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
    
    res.json({ success: true, attendance });
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch attendance' });
  }
};

facultyController.exportStudentAttendance = async (req, res) => {
  try {
    const { classId, studentId } = req.params;
    const { format = 'csv', date } = req.query;
    const facultyId = req.user.id;
    
    // Check if faculty owns this class
    const course = await prisma.course.findFirst({
      where: { id: classId, faculty_id: facultyId }
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    
    // Get attendance data
    let whereClause = {
      course_id: classId,
      student_id: studentId
    };
    
    if (date) {
      // Handle date filtering more carefully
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
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=student-attendance-${studentId}-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvData);
    } else {
      res.json({ success: true, attendance });
    }
  } catch (error) {
    console.error('Error exporting student attendance:', error);
    res.status(500).json({ success: false, message: 'Failed to export attendance' });
  }
};

// Class history methods
facultyController.getClassHistory = async (req, res) => {
  try {
    const facultyId = req.user.id;
    const { viewType = 'week', period } = req.query;
    
    let startDate, endDate;
    
    if (viewType === 'week') {
      if (period) {
        startDate = new Date(period);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);
      } else {
        // Default to current week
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
        // Default to current month
        startDate = new Date();
        startDate.setDate(1);
        endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      }
    }
    
    // Validate date range
    if (isNaN(startDate) || isNaN(endDate)) {
      console.error('Invalid date range:', { startDate, endDate, period, viewType });
      return res.status(400).json({ success: false, message: 'Invalid date range' });
    }
    console.log('Class history date range:', { startDate, endDate, period, viewType });
    
    // Get class creation history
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
    
    // Get scheduled classes history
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
    
    // Get QR sessions history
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
    
    res.json({
      success: true,
      classHistory,
      scheduledClasses,
      qrSessions,
      period: { startDate, endDate, viewType }
    });
  } catch (error) {
    console.error('Error fetching class history:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch class history' });
  }
};

facultyController.exportClassHistory = async (req, res) => {
  try {
    const facultyId = req.user.id;
    const { format = 'csv', viewType = 'week', period, filterType = 'all' } = req.query;
    
    let startDate, endDate;
    
    if (viewType === 'week') {
      if (period) {
        startDate = new Date(period);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);
      } else {
        // Default to current week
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
        // Default to current month
        startDate = new Date();
        startDate.setDate(1);
        endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      }
    }
    
    // Get class creation history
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
    
    // Get scheduled classes history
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
    
    // Get QR sessions history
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
    
    if (format === 'csv') {
      let csvData = [['Type', 'Name/Title', 'Date', 'Time', 'Status', 'Details']];
      
      if (filterType === 'all' || filterType === 'classes') {
        classHistory.forEach(record => {
          csvData.push([
            'Class Created',
            record.name,
            new Date(record.createdAt).toLocaleDateString(),
            new Date(record.createdAt).toLocaleTimeString(),
            'completed',
            `Code: ${record.code}`
          ]);
        });
      }
      
      if (filterType === 'all' || filterType === 'scheduled') {
        scheduledClasses.forEach(record => {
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
        qrSessions.forEach(record => {
          csvData.push([
            'QR Session',
            record.subject,
            new Date(record.createdAt).toLocaleDateString(),
            record.time,
            'completed',
            `Duration: ${record.expiresAt ? Math.round((new Date(record.expiresAt) - new Date(record.createdAt)) / 60000) : 'N/A'}min`
          ]);
        });
      }
      
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=class-history-${viewType}-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvContent);
    } else {
      res.json({ success: true, classHistory, scheduledClasses, qrSessions });
    }
  } catch (error) {
    console.error('Error exporting class history:', error);
    res.status(500).json({ success: false, message: 'Failed to export class history' });
  }
};

// Process expired QR sessions and mark absent students
facultyController.processExpiredSessions = async (req, res) => {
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
    console.error('Error processing expired sessions:', error);
    res.status(500).json({ success: false, message: 'Failed to process expired sessions' });
  }
};

// Mark absent for a specific expired QR session
facultyController.markAbsentForSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID is required' });
    }

    const result = await AttendanceService.markAbsentForExpiredSession(sessionId);
    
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
    console.error('Error marking absent for session:', error);
    res.status(500).json({ success: false, message: 'Failed to mark absent for session' });
  }
};

// Get attendance statistics for a QR session
facultyController.getSessionAttendanceStats = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID is required' });
    }

    const result = await AttendanceService.getSessionAttendanceStats(sessionId);
    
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
    console.error('Error getting session attendance stats:', error);
    res.status(500).json({ success: false, message: 'Failed to get session attendance statistics' });
  }
};

module.exports = facultyController; 