const prisma = require('../lib/prisma');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');

function getUserModel(role) {
  switch (role) {
    case 'STUDENT': return prisma.student;
    case 'FACULTY': return prisma.faculty;
    case 'ADMIN': return prisma.admin;
    default: throw ApiError.badRequest('Invalid role');
  }
}

class AdminService {
  async getDashboardStats() {
    const totalStudents = await prisma.student.count();
    const totalFaculty = await prisma.faculty.count();
    const totalAdmins = await prisma.admin.count();
    const totalClasses = await prisma.course.count();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentSessions = await prisma.qRSession.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { courseId: true }
    });
    const activeCourseIds = Array.from(new Set(recentSessions.map(s => s.courseId).filter(Boolean)));
    const activeClasses = activeCourseIds.length;

    return { totalStudents, totalFaculty, totalAdmins, totalClasses, activeClasses };
  }

  async listUsers(options = {}) {
    const { skip, take, page, limit } = options;
    let students = [], faculty = [], admins = [];
    let totalStudents = 0, totalFaculty = 0, totalAdmins = 0;

    try {
      [students, totalStudents] = await Promise.all([
        prisma.student.findMany({ orderBy: { name: 'asc' }, skip, take, select: { id: true, name: true, email: true, role: true, created_at: true } }),
        prisma.student.count(),
      ]);
    } catch (err) {
      console.error('Error fetching students:', err);
    }

    try {
      [faculty, totalFaculty] = await Promise.all([
        prisma.faculty.findMany({ orderBy: { name: 'asc' }, skip, take, select: { id: true, name: true, email: true, role: true, created_at: true } }),
        prisma.faculty.count(),
      ]);
    } catch (err) {
      console.error('Error fetching faculty:', err);
    }

    try {
      [admins, totalAdmins] = await Promise.all([
        prisma.admin.findMany({ orderBy: { name: 'asc' }, skip, take, select: { id: true, name: true, email: true, role: true, created_at: true } }),
        prisma.admin.count(),
      ]);
    } catch (err) {
      console.error('Error fetching admins:', err);
    }

    const users = [
      ...students.map(u => ({ ...u, role: u.role || 'STUDENT' })),
      ...faculty.map(u => ({ ...u, role: u.role || 'FACULTY' })),
      ...admins.map(u => ({ ...u, role: u.role || 'ADMIN' }))
    ];
    const total = totalStudents + totalFaculty + totalAdmins;

    return { users, total };
  }

  async listUsersByRole(role) {
    if (!role) throw ApiError.badRequest('Role required');
    let users = [];
    try {
      if (role === 'STUDENT') {
        users = await prisma.$queryRaw`SELECT * FROM students ORDER BY name`;
      } else if (role === 'FACULTY') {
        users = await prisma.$queryRaw`SELECT * FROM faculty ORDER BY name`;
      } else if (role === 'ADMIN') {
        users = await prisma.$queryRaw`SELECT * FROM admins ORDER BY name`;
      } else {
        throw ApiError.badRequest('Invalid role');
      }
    } catch (dbError) {
      console.error(`Error fetching ${role} users:`, dbError);
      users = [];
    }
    return users.map(u => ({ ...u, role }));
  }

  async createUser({ name, email, password, role }) {
    if (!name || !email || !password || !role) {
      throw ApiError.badRequest('Missing required fields');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const model = getUserModel(role);
    const data = { name, email, password: hashedPassword, role };
    const user = await model.create({ data });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async updateUser(id, { name, email, role }) {
    if (!role) throw ApiError.badRequest('Role required');
    const model = getUserModel(role);
    const data = { name, email, role };
    const user = await model.update({ where: { id }, data });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async deleteUser(id, role) {
    if (!role) throw ApiError.badRequest('Role required');
    const model = getUserModel(role);
    await model.delete({ where: { id } });
    return true;
  }

  async listCourses() {
    const courses = await prisma.course.findMany({
      include: {
        faculty: { select: { id: true, name: true, email: true } },
        _count: { select: { students: true } }
      },
      orderBy: { name: 'asc' }
    });
    return courses.map(course => ({ ...course, batch: course.batch || null, studentCount: course._count?.students || 0 }));
  }

  async createCourse({ name, code, department, semester, facultyId, room, schedule }) {
    if (!name || !code || !department || !semester || !facultyId) {
      throw ApiError.badRequest('Missing required fields');
    }
    const existing = await prisma.course.findUnique({ where: { code } });
    if (existing) {
      throw ApiError.badRequest('Course code already exists');
    }
    const course = await prisma.course.create({
      data: {
        name,
        code,
        department,
        semester: parseInt(semester),
        facultyId,
        room: room || null,
        schedule: schedule || null
      }
    });
    return course;
  }

  async updateCourse(id, { name, code, department, semester, facultyId, room, schedule }) {
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) throw ApiError.notFound('Course not found');
    
    if (code && code !== course.code) {
      const codeExists = await prisma.course.findFirst({ where: { code, id: { not: id } } });
      if (codeExists) {
        throw ApiError.badRequest('Course code already exists');
      }
    }
    
    const updated = await prisma.course.update({
      where: { id },
      data: {
        name: name || course.name,
        code: code || course.code,
        department: department || course.department,
        semester: semester ? parseInt(semester) : course.semester,
        facultyId: facultyId || course.facultyId,
        room: room !== undefined ? room : course.room,
        schedule: schedule !== undefined ? schedule : course.schedule
      }
    });
    return updated;
  }

  async deleteCourse(id) {
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) throw ApiError.notFound('Course not found');
    
    await prisma.attendance.deleteMany({ where: { courseId: id } });
    await prisma.enrollmentRequest.deleteMany({ where: { courseId: id } });
    await prisma.leaveRequest.deleteMany({ where: { courseId: id } });
    await prisma.qRSession.deleteMany({ where: { courseId: id } });
    await prisma.announcement.deleteMany({ where: { courseId: id } });
    
    await prisma.course.delete({ where: { id } });
    return true;
  }

  async getAttendanceRecords(options = {}) {
    const { courseId, studentId, dateFrom, dateTo, skip, take } = options;
    const where = {};
    if (courseId) where.course_id = courseId;
    if (studentId) where.student_id = studentId;
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) where.date.lte = new Date(dateTo);
    }

    const [records, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: {
          courses: { select: { id: true, name: true, code: true } },
          students: { select: { id: true, name: true, email: true, roll_number: true } },
        },
        orderBy: { date: 'desc' },
        skip,
        take
      }),
      prisma.attendance.count({ where })
    ]);

    const formattedRecords = records.map(record => ({
      id: record.id,
      date: record.date,
      status: record.status,
      studentId: record.student_id,
      studentName: record.students?.name || 'Unknown Student',
      studentEmail: record.students?.email || '',
      studentRollNumber: record.students?.roll_number || '',
      courseId: record.course_id,
      courseName: record.courses?.name || 'Unknown Course',
      courseCode: record.courses?.code || '',
      qrSessionId: record.qrSessionId,
      createdAt: record.created_at,
      updatedAt: record.updated_at
    }));

    return { records: formattedRecords, total };
  }
}

module.exports = new AdminService();
