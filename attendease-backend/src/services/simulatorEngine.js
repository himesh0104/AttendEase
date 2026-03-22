/**
 * Simulator Engine — What-If Attendance Scenarios
 * 
 * "If I attend next 5 classes, what happens?"
 * 
 * Calculates projected attendance, risk score, and
 * minimum classes needed to reach safety thresholds.
 */

const prisma = require('../lib/prisma');
const predictionEngine = require('./predictionEngine');

class SimulatorEngine {
  constructor() {
    this.THRESHOLD = 75;
  }

  /**
   * Run a what-if simulation
   * 
   * @param {string} studentId 
   * @param {object} params
   * @param {number} params.classesToAttend - How many upcoming classes the student plans to attend
   * @param {number} params.totalUpcoming - Total upcoming classes in the period (default: classesToAttend)
   * @param {string} [params.courseId] - Optional specific course
   * @returns {object} Simulation results
   */
  async simulate(studentId, { classesToAttend, totalUpcoming = null, courseId = null }) {
    totalUpcoming = totalUpcoming || classesToAttend;

    // Validate inputs
    if (classesToAttend < 0 || totalUpcoming < 0) {
      return { error: 'Values must be non-negative.' };
    }
    if (classesToAttend > totalUpcoming) {
      return { error: 'Classes to attend cannot exceed total upcoming classes.' };
    }
    if (totalUpcoming > 100) {
      return { error: 'Simulation limited to 100 upcoming classes.' };
    }

    // Get current attendance data
    const whereClause = { student_id: studentId };
    if (courseId) whereClause.course_id = courseId;

    const [currentAttendance, currentRisk] = await Promise.all([
      prisma.attendance.findMany({
        where: whereClause,
        select: { status: true },
      }),
      predictionEngine.calculateRiskScore(studentId, courseId),
    ]);

    const totalCurrent = currentAttendance.length;
    const presentCurrent = currentAttendance.filter(
      a => a.status === 'PRESENT' || a.status === 'present'
    ).length;

    // Handle edge case: no existing data
    if (totalCurrent === 0) {
      const projectedPct = totalUpcoming > 0
        ? Math.round((classesToAttend / totalUpcoming) * 1000) / 10
        : 0;

      return {
        current: {
          totalClasses: 0,
          presentClasses: 0,
          attendancePct: 0,
          riskScore: 0,
          riskLevel: 'unknown',
        },
        projected: {
          totalClasses: totalUpcoming,
          presentClasses: classesToAttend,
          attendancePct: projectedPct,
          riskScore: this._estimateRiskScore(projectedPct),
          riskLevel: this._getRiskLevel(this._estimateRiskScore(projectedPct)),
        },
        delta: {
          attendanceChange: projectedPct,
          riskChange: 0,
          improved: projectedPct >= this.THRESHOLD,
        },
        thresholdAnalysis: this._analyzeThreshold(0, 0, totalUpcoming),
        recommendation: this._generateRecommendation(projectedPct, 0),
        simulation: { classesToAttend, totalUpcoming, courseId },
      };
    }

    // Calculate current percentage
    const currentPct = Math.round((presentCurrent / totalCurrent) * 1000) / 10;

    // Calculate projected values
    const projectedTotal = totalCurrent + totalUpcoming;
    const projectedPresent = presentCurrent + classesToAttend;
    const projectedPct = Math.round((projectedPresent / projectedTotal) * 1000) / 10;

    // Estimate projected risk score
    const projectedRiskScore = this._estimateRiskScore(projectedPct);
    const projectedRiskLevel = this._getRiskLevel(projectedRiskScore);

    // Threshold analysis
    const thresholdAnalysis = this._analyzeThreshold(
      presentCurrent, totalCurrent, totalUpcoming
    );

    return {
      current: {
        totalClasses: totalCurrent,
        presentClasses: presentCurrent,
        attendancePct: currentPct,
        riskScore: currentRisk.score,
        riskLevel: currentRisk.level,
      },
      projected: {
        totalClasses: projectedTotal,
        presentClasses: projectedPresent,
        attendancePct: projectedPct,
        riskScore: projectedRiskScore,
        riskLevel: projectedRiskLevel,
      },
      delta: {
        attendanceChange: Math.round((projectedPct - currentPct) * 10) / 10,
        riskChange: currentRisk.score - projectedRiskScore,
        improved: projectedPct > currentPct,
      },
      thresholdAnalysis,
      recommendation: this._generateRecommendation(projectedPct, currentPct),
      simulation: { classesToAttend, totalUpcoming, courseId },
    };
  }

  /**
   * Quick simulation: how many classes needed to reach X%
   */
  async classesNeededFor(studentId, targetPct = 75, courseId = null) {
    const whereClause = { student_id: studentId };
    if (courseId) whereClause.course_id = courseId;

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      select: { status: true },
    });

    const total = attendance.length;
    const present = attendance.filter(
      a => a.status === 'PRESENT' || a.status === 'present'
    ).length;

    if (total === 0) {
      return { classesNeeded: 1, currentPct: 0, targetPct, message: 'No attendance data yet.' };
    }

    const currentPct = (present / total) * 100;

    if (currentPct >= targetPct) {
      // Calculate buffer: how many classes can be missed while staying above target
      let canMiss = 0;
      let simTotal = total;
      let simPresent = present;
      while ((simPresent / (simTotal + 1)) * 100 >= targetPct) {
        simTotal++;
        canMiss++;
      }

      return {
        classesNeeded: 0,
        currentPct: Math.round(currentPct * 10) / 10,
        targetPct,
        buffer: canMiss,
        message: `You're already above ${targetPct}%! You can miss up to ${canMiss} more classes.`,
        status: 'safe',
      };
    }

    // Calculate minimum consecutive classes to attend
    let needed = 0;
    let simPresent = present;
    let simTotal = total;

    while ((simPresent / simTotal) * 100 < targetPct && needed < 200) {
      simPresent++;
      simTotal++;
      needed++;
    }

    if (needed >= 200) {
      return {
        classesNeeded: -1,
        currentPct: Math.round(currentPct * 10) / 10,
        targetPct,
        message: `Your attendance is too low to recover to ${targetPct}% within a reasonable timeframe.`,
        status: 'critical',
      };
    }

    return {
      classesNeeded: needed,
      currentPct: Math.round(currentPct * 10) / 10,
      targetPct,
      projectedAfter: Math.round((simPresent / simTotal) * 1000) / 10,
      message: `You need to attend the next ${needed} consecutive classes to reach ${targetPct}%.`,
      status: needed <= 5 ? 'recoverable' : needed <= 15 ? 'challenging' : 'difficult',
    };
  }

  /**
   * Batch simulation: show outcomes for different scenarios
   */
  async batchSimulate(studentId, courseId = null) {
    const scenarios = [0, 3, 5, 8, 10, 15];
    const results = [];

    for (const count of scenarios) {
      const result = await this.simulate(studentId, {
        classesToAttend: count,
        totalUpcoming: 15,
        courseId,
      });
      results.push({
        scenario: `Attend ${count} of next 15`,
        attendancePct: result.projected?.attendancePct,
        riskLevel: result.projected?.riskLevel,
        riskScore: result.projected?.riskScore,
      });
    }

    return { scenarios: results, totalUpcoming: 15 };
  }

  // --- Internal helpers ---

  _estimateRiskScore(attendancePct) {
    const attendanceRisk = Math.max(0, 100 - attendancePct);
    // Simplified risk without decline/consecutive factors for simulation
    return Math.min(100, Math.round(attendanceRisk * 0.7));
  }

  _getRiskLevel(score) {
    if (score >= 70) return 'critical';
    if (score >= 50) return 'high';
    if (score >= 30) return 'medium';
    if (score >= 15) return 'low';
    return 'safe';
  }

  _analyzeThreshold(presentCurrent, totalCurrent, totalUpcoming) {
    // Find minimum classes needed to stay at/above 75%
    let minNeeded = 0;
    const projectedTotal = totalCurrent + totalUpcoming;

    for (let attend = 0; attend <= totalUpcoming; attend++) {
      const projectedPresent = presentCurrent + attend;
      const pct = (projectedPresent / projectedTotal) * 100;
      if (pct >= this.THRESHOLD) {
        minNeeded = attend;
        break;
      }
      if (attend === totalUpcoming) {
        minNeeded = totalUpcoming + 1; // Impossible within this period
      }
    }

    const isAchievable = minNeeded <= totalUpcoming;

    return {
      threshold: this.THRESHOLD,
      minClassesNeeded: isAchievable ? minNeeded : -1,
      isAchievable,
      message: isAchievable
        ? `You need to attend at least ${minNeeded} of the next ${totalUpcoming} classes to stay above ${this.THRESHOLD}%.`
        : `Even attending all ${totalUpcoming} upcoming classes won't bring you above ${this.THRESHOLD}%.`,
    };
  }

  _generateRecommendation(projectedPct, currentPct) {
    if (projectedPct >= 90) {
      return {
        status: 'excellent',
        emoji: '🛡️',
        message: 'Excellent! You\'ll be in a very safe position.',
      };
    }
    if (projectedPct >= 80) {
      return {
        status: 'good',
        emoji: '✅',
        message: 'Good standing. You\'ll have a comfortable buffer above the threshold.',
      };
    }
    if (projectedPct >= 75) {
      return {
        status: 'borderline',
        emoji: '⚠️',
        message: 'You\'ll be just above the threshold. Try to attend more classes for safety.',
      };
    }
    if (projectedPct >= 65) {
      return {
        status: 'warning',
        emoji: '🔶',
        message: 'Still below 75%. You need to attend more classes to avoid debarment risk.',
      };
    }
    return {
      status: 'critical',
      emoji: '🚨',
      message: 'Critical situation. Attend every possible class immediately.',
    };
  }
}

module.exports = new SimulatorEngine();
