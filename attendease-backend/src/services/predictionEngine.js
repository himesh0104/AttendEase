/**
 * Prediction Engine — Risk Scoring & Trend Forecasting
 * 
 * Risk Score Formula:
 *   score = (attendance_weight * attendance_pct) 
 *         + (decline_weight * recent_decline_rate) 
 *         + (consecutive_weight * consecutive_misses)
 * 
 * Uses moving averages and threshold logic — no ML needed.
 */

const prisma = require('../lib/prisma');

class PredictionEngine {
  constructor() {
    this.THRESHOLD = 75; // Minimum attendance percentage
    this.WEIGHTS = {
      attendance: 0.4,
      decline: 0.35,
      consecutive: 0.25,
    };
  }

  /**
   * Calculate risk score for a student (0-100, higher = more at risk)
   */
  async calculateRiskScore(studentId, courseId = null) {
    const whereClause = { student_id: studentId };
    if (courseId) whereClause.course_id = courseId;

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: 'desc' },
      take: 60, // Last 60 records
    });

    if (attendance.length === 0) {
      return { score: 0, level: 'unknown', factors: {} };
    }

    // Factor 1: Overall attendance percentage
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'PRESENT' || a.status === 'present').length;
    const attendancePct = (presentClasses / totalClasses) * 100;

    // Factor 2: Recent decline (compare last 2 weeks vs previous 2 weeks)
    const recentRecords = attendance.slice(0, Math.min(14, attendance.length));
    const olderRecords = attendance.slice(14, Math.min(28, attendance.length));
    
    const recentPct = recentRecords.length > 0
      ? (recentRecords.filter(a => a.status === 'PRESENT' || a.status === 'present').length / recentRecords.length) * 100
      : attendancePct;
    
    const olderPct = olderRecords.length > 0
      ? (olderRecords.filter(a => a.status === 'PRESENT' || a.status === 'present').length / olderRecords.length) * 100
      : attendancePct;
    
    const declineRate = Math.max(0, olderPct - recentPct); // Only count decline, not improvement

    // Factor 3: Consecutive misses
    let consecutiveMisses = 0;
    for (const record of attendance) {
      if (record.status === 'ABSENT' || record.status === 'absent') {
        consecutiveMisses++;
      } else {
        break;
      }
    }

    // Normalize each factor to 0-100
    const attendanceRisk = Math.max(0, 100 - attendancePct);
    const declineRisk = Math.min(100, declineRate * 2);
    const consecutiveRisk = Math.min(100, consecutiveMisses * 20);

    // Weighted score
    const score = Math.round(
      this.WEIGHTS.attendance * attendanceRisk +
      this.WEIGHTS.decline * declineRisk +
      this.WEIGHTS.consecutive * consecutiveRisk
    );

    const level = this.getRiskLevel(score);

    return {
      score: Math.min(100, score),
      level,
      attendancePct: Math.round(attendancePct * 10) / 10,
      factors: {
        attendanceRisk: Math.round(attendanceRisk),
        declineRate: Math.round(declineRate * 10) / 10,
        consecutiveMisses,
        recentTrend: recentPct >= olderPct ? 'improving' : 'declining',
      },
    };
  }

  getRiskLevel(score) {
    if (score >= 70) return 'critical';
    if (score >= 50) return 'high';
    if (score >= 30) return 'medium';
    if (score >= 15) return 'low';
    return 'safe';
  }

  /**
   * Calculate moving average for attendance trend
   */
  calculateMovingAverage(records, windowSize = 7) {
    if (records.length < windowSize) return [];
    
    const averages = [];
    for (let i = 0; i <= records.length - windowSize; i++) {
      const window = records.slice(i, i + windowSize);
      const presentCount = window.filter(r => r.status === 'PRESENT' || r.status === 'present').length;
      averages.push({
        date: window[Math.floor(windowSize / 2)].date,
        average: Math.round((presentCount / windowSize) * 100),
      });
    }
    return averages;
  }

  /**
   * Predict probability of falling below threshold
   */
  async predictThresholdBreach(studentId, courseId, remainingClasses = 10) {
    const risk = await this.calculateRiskScore(studentId, courseId);
    const attendancePct = risk.attendancePct;

    if (attendancePct >= this.THRESHOLD + 10) {
      return {
        probability: Math.max(5, Math.round(risk.score * 0.3)),
        currentPct: attendancePct,
        threshold: this.THRESHOLD,
        classesNeeded: 0,
        message: `You're safely above ${this.THRESHOLD}%. Keep it up!`,
      };
    }

    // Calculate minimum classes to attend to stay above threshold
    const totalAttended = await prisma.attendance.count({
      where: { student_id: studentId, ...(courseId ? { course_id: courseId } : {}), status: { in: ['PRESENT', 'present'] } },
    });
    const totalClasses = await prisma.attendance.count({
      where: { student_id: studentId, ...(courseId ? { course_id: courseId } : {}) },
    });

    let classesNeeded = 0;
    let simulatedAttended = totalAttended;
    let simulatedTotal = totalClasses;

    while (simulatedTotal < totalClasses + remainingClasses) {
      simulatedAttended++;
      simulatedTotal++;
      if ((simulatedAttended / simulatedTotal) * 100 >= this.THRESHOLD) {
        classesNeeded = simulatedTotal - totalClasses;
        break;
      }
    }

    if (classesNeeded === 0 && attendancePct < this.THRESHOLD) {
      classesNeeded = remainingClasses; // Need all remaining
    }

    const probability = Math.min(95, Math.round(risk.score * 0.8 + (this.THRESHOLD - attendancePct) * 1.5));

    return {
      probability: Math.max(0, probability),
      currentPct: attendancePct,
      threshold: this.THRESHOLD,
      classesNeeded: Math.max(0, classesNeeded),
      remainingClasses,
      message: this.generatePredictionMessage(attendancePct, classesNeeded, probability),
    };
  }

  generatePredictionMessage(currentPct, classesNeeded, probability) {
    if (currentPct >= 85) {
      return `Great standing! Your attendance is ${currentPct}%. You have a comfortable buffer.`;
    }
    if (currentPct >= 75) {
      return `You're at ${currentPct}%. Be cautious — missing more classes could put you at risk.`;
    }
    if (currentPct >= 65) {
      return `⚠️ Warning: ${currentPct}% attendance. You need to attend at least ${classesNeeded} of your next classes to recover above 75%.`;
    }
    return `🚨 Critical: ${currentPct}% attendance — ${probability}% chance of debarment. Attend ALL upcoming classes immediately.`;
  }

  /**
   * Get all at-risk students for a course
   */
  async getAtRiskStudents(courseId) {
    const students = await prisma.student.findMany({
      where: {
        courses: { some: { id: courseId } },
      },
      select: { id: true, name: true, email: true, roll_number: true },
    });

    const riskResults = [];
    for (const student of students) {
      const risk = await this.calculateRiskScore(student.id, courseId);
      if (risk.level !== 'safe' && risk.level !== 'unknown') {
        riskResults.push({
          student: { id: student.id, name: student.name, email: student.email, rollNumber: student.roll_number },
          ...risk,
        });
      }
    }

    return riskResults.sort((a, b) => b.score - a.score);
  }
}

module.exports = new PredictionEngine();
