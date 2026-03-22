/**
 * Insight Engine — Behavioral Analysis & Pattern Detection
 * 
 * Analyzes attendance patterns to surface actionable intelligence:
 * - Weekly/monthly trends
 * - Day-of-week patterns (e.g., students skip Mondays)
 * - Course engagement scores
 * - Anomaly detection (sudden drops/spikes)
 */

const prisma = require('../lib/prisma');

class InsightEngine {
  /**
   * Generate comprehensive insights for a student
   */
  async getStudentInsights(studentId) {
    const attendance = await prisma.attendance.findMany({
      where: { student_id: studentId },
      include: { courses: { select: { name: true, code: true, id: true } } },
      orderBy: { date: 'desc' },
      take: 200,
    });

    if (attendance.length === 0) {
      return { hasData: false, message: 'No attendance data available yet.' };
    }

    const overallStats = this.calculateOverallStats(attendance);
    const weeklyTrend = this.calculateWeeklyTrend(attendance);
    const dayPatterns = this.analyzeDayOfWeekPattern(attendance);
    const courseBreakdown = this.analyzeByCourse(attendance);
    const streaks = this.calculateStreaks(attendance);
    const anomalies = this.detectAnomalies(weeklyTrend);

    return {
      hasData: true,
      overall: overallStats,
      weeklyTrend,
      dayPatterns,
      courseBreakdown,
      streaks,
      anomalies,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate insights for a course (faculty view)
   */
  async getCourseInsights(courseId) {
    const attendance = await prisma.attendance.findMany({
      where: { course_id: courseId },
      include: { students: { select: { id: true, name: true, roll_number: true } } },
      orderBy: { date: 'desc' },
      take: 500,
    });

    if (attendance.length === 0) {
      return { hasData: false, message: 'No attendance data for this course yet.' };
    }

    const overallStats = this.calculateOverallStats(attendance);
    const weeklyTrend = this.calculateWeeklyTrend(attendance);
    const studentEngagement = this.analyzeStudentEngagement(attendance);
    const sessionAnalysis = this.analyzeSessionPatterns(attendance);

    return {
      hasData: true,
      overall: overallStats,
      weeklyTrend,
      studentEngagement,
      sessionAnalysis,
      totalStudents: new Set(attendance.map(a => a.student_id)).size,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate system-wide insights (admin view)
   */
  async getSystemInsights() {
    const [studentCount, facultyCount, courseCount, totalAttendance] = await Promise.all([
      prisma.student.count(),
      prisma.faculty.count(),
      prisma.course.count(),
      prisma.attendance.count(),
    ]);

    const recentAttendance = await prisma.attendance.findMany({
      where: {
        date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { date: 'desc' },
    });

    const overallStats = this.calculateOverallStats(recentAttendance);
    const weeklyTrend = this.calculateWeeklyTrend(recentAttendance);

    return {
      hasData: true,
      system: { studentCount, facultyCount, courseCount, totalAttendance },
      last30Days: overallStats,
      weeklyTrend,
      generatedAt: new Date().toISOString(),
    };
  }

  // --- Internal Analysis Methods ---

  calculateOverallStats(records) {
    const total = records.length;
    const present = records.filter(r => r.status === 'PRESENT' || r.status === 'present').length;
    const absent = total - present;
    const percentage = total > 0 ? Math.round((present / total) * 1000) / 10 : 0;

    return { total, present, absent, percentage };
  }

  calculateWeeklyTrend(records) {
    const weeks = new Map();
    
    records.forEach(record => {
      const date = new Date(record.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeks.has(weekKey)) {
        weeks.set(weekKey, { total: 0, present: 0, weekStart: weekKey });
      }
      const week = weeks.get(weekKey);
      week.total++;
      if (record.status === 'PRESENT' || record.status === 'present') week.present++;
    });

    return Array.from(weeks.values())
      .map(w => ({
        ...w,
        percentage: Math.round((w.present / w.total) * 100),
      }))
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
      .slice(-8); // Last 8 weeks
  }

  analyzeDayOfWeekPattern(records) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayStats = days.map(() => ({ total: 0, present: 0 }));

    records.forEach(record => {
      const dayIndex = new Date(record.date).getDay();
      dayStats[dayIndex].total++;
      if (record.status === 'PRESENT' || record.status === 'present') dayStats[dayIndex].present++;
    });

    return days.map((day, i) => ({
      day,
      total: dayStats[i].total,
      present: dayStats[i].present,
      percentage: dayStats[i].total > 0 ? Math.round((dayStats[i].present / dayStats[i].total) * 100) : 0,
    })).filter(d => d.total > 0);
  }

  analyzeByCourse(records) {
    const courses = new Map();
    
    records.forEach(record => {
      const courseKey = record.course_id;
      if (!courses.has(courseKey)) {
        courses.set(courseKey, {
          courseId: courseKey,
          courseName: record.courses?.name || 'Unknown',
          courseCode: record.courses?.code || '',
          total: 0,
          present: 0,
        });
      }
      const course = courses.get(courseKey);
      course.total++;
      if (record.status === 'PRESENT' || record.status === 'present') course.present++;
    });

    return Array.from(courses.values()).map(c => ({
      ...c,
      percentage: Math.round((c.present / c.total) * 100),
    })).sort((a, b) => a.percentage - b.percentage);
  }

  calculateStreaks(records) {
    const sorted = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;

    // Current streak (from most recent)
    for (const record of sorted) {
      if (record.status === 'PRESENT' || record.status === 'present') {
        currentStreak++;
      } else {
        break;
      }
    }

    // Best streak
    for (const record of sorted) {
      if (record.status === 'PRESENT' || record.status === 'present') {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    return { currentStreak, bestStreak };
  }

  analyzeStudentEngagement(records) {
    const students = new Map();
    
    records.forEach(record => {
      const id = record.student_id;
      if (!students.has(id)) {
        students.set(id, {
          studentId: id,
          name: record.students?.name || 'Unknown',
          rollNumber: record.students?.roll_number || '',
          total: 0,
          present: 0,
        });
      }
      const student = students.get(id);
      student.total++;
      if (record.status === 'PRESENT' || record.status === 'present') student.present++;
    });

    return Array.from(students.values())
      .map(s => ({
        ...s,
        percentage: Math.round((s.present / s.total) * 100),
        engagementLevel: s.present / s.total >= 0.85 ? 'high' : s.present / s.total >= 0.65 ? 'medium' : 'low',
      }))
      .sort((a, b) => a.percentage - b.percentage);
  }

  analyzeSessionPatterns(records) {
    const sessions = new Map();
    
    records.forEach(record => {
      if (!record.qrSessionId) return;
      if (!sessions.has(record.qrSessionId)) {
        sessions.set(record.qrSessionId, { total: 0, present: 0, date: record.date });
      }
      const session = sessions.get(record.qrSessionId);
      session.total++;
      if (record.status === 'PRESENT' || record.status === 'present') session.present++;
    });

    const sessionList = Array.from(sessions.values());
    const avgAttendance = sessionList.length > 0
      ? Math.round(sessionList.reduce((sum, s) => sum + (s.present / s.total) * 100, 0) / sessionList.length)
      : 0;

    return {
      totalSessions: sessionList.length,
      averageAttendance: avgAttendance,
    };
  }

  detectAnomalies(weeklyTrend) {
    if (weeklyTrend.length < 3) return [];
    
    const anomalies = [];
    for (let i = 1; i < weeklyTrend.length; i++) {
      const diff = weeklyTrend[i].percentage - weeklyTrend[i - 1].percentage;
      if (Math.abs(diff) >= 20) {
        anomalies.push({
          week: weeklyTrend[i].weekStart,
          type: diff > 0 ? 'spike' : 'drop',
          change: diff,
          message: diff > 0
            ? `Attendance spiked by ${Math.abs(diff)}% in week of ${weeklyTrend[i].weekStart}`
            : `Attendance dropped by ${Math.abs(diff)}% in week of ${weeklyTrend[i].weekStart}`,
        });
      }
    }
    return anomalies;
  }
}

module.exports = new InsightEngine();
