/**
 * Recommendation Engine — Actionable Suggestions
 * 
 * Generates personalized, context-aware recommendations:
 * - Recovery plans for at-risk students
 * - Improvement strategies
 * - Class-specific advice
 */

const predictionEngine = require('./predictionEngine');
const insightEngine = require('./insightEngine');

class RecommendationEngine {
  /**
   * Generate actionable recommendations for a student
   */
  async getStudentRecommendations(studentId) {
    const [risk, insights] = await Promise.all([
      predictionEngine.calculateRiskScore(studentId),
      insightEngine.getStudentInsights(studentId),
    ]);

    if (!insights.hasData) {
      return {
        recommendations: [{
          type: 'info',
          priority: 'low',
          title: 'Start Tracking',
          message: 'Mark your attendance to receive personalized insights and recommendations.',
          icon: '📊',
        }],
      };
    }

    const recommendations = [];

    // Risk-based recommendations
    if (risk.level === 'critical') {
      recommendations.push({
        type: 'urgent',
        priority: 'critical',
        title: 'Immediate Action Required',
        message: `Your attendance is at ${risk.attendancePct}%. Attend ALL upcoming classes to avoid debarment.`,
        icon: '🚨',
        action: 'View recovery plan',
      });
    } else if (risk.level === 'high') {
      recommendations.push({
        type: 'warning',
        priority: 'high',
        title: 'Attendance Warning',
        message: `Your attendance is declining. You need to attend consistently for the next 2 weeks to recover.`,
        icon: '⚠️',
        action: 'See details',
      });
    }

    // Streak-based motivational recommendations
    if (insights.streaks?.currentStreak >= 5) {
      recommendations.push({
        type: 'positive',
        priority: 'low',
        title: `${insights.streaks.currentStreak}-Day Streak! 🔥`,
        message: `Amazing! You've attended ${insights.streaks.currentStreak} classes in a row. Keep the momentum!`,
        icon: '🔥',
      });
    }

    // Day pattern recommendations
    const worstDay = insights.dayPatterns?.reduce((worst, day) =>
      day.total > 2 && day.percentage < (worst?.percentage ?? 100) ? day : worst, null);
    
    if (worstDay && worstDay.percentage < 60) {
      recommendations.push({
        type: 'insight',
        priority: 'medium',
        title: `${worstDay.day} Pattern Detected`,
        message: `You tend to miss classes on ${worstDay.day}s (${worstDay.percentage}% attendance). Try setting a reminder!`,
        icon: '📅',
      });
    }

    // Course-specific recommendations
    const weakCourses = insights.courseBreakdown?.filter(c => c.percentage < 70) || [];
    if (weakCourses.length > 0) {
      const courseName = weakCourses[0].courseName || weakCourses[0].courseCode;
      recommendations.push({
        type: 'warning',
        priority: 'high',
        title: `Focus on ${courseName}`,
        message: `Your attendance in ${courseName} is only ${weakCourses[0].percentage}%. Prioritize this course.`,
        icon: '📚',
      });
    }

    // Trend-based recommendations
    if (risk.factors?.recentTrend === 'improving') {
      recommendations.push({
        type: 'positive',
        priority: 'low',
        title: 'Upward Trend! 📈',
        message: 'Your recent attendance is improving. Consistency is key — keep showing up!',
        icon: '📈',
      });
    } else if (risk.factors?.recentTrend === 'declining' && risk.level !== 'critical') {
      recommendations.push({
        type: 'insight',
        priority: 'medium',
        title: 'Declining Trend Detected',
        message: `Your attendance has dropped ${risk.factors.declineRate}% recently. Reverse this before it becomes critical.`,
        icon: '📉',
      });
    }

    // General best practice
    if (recommendations.length === 0 || risk.level === 'safe') {
      recommendations.push({
        type: 'positive',
        priority: 'low',
        title: 'You\'re Doing Great! ✨',
        message: `Attendance at ${risk.attendancePct}%. You're in good standing. Keep it up!`,
        icon: '✨',
      });
    }

    return {
      riskLevel: risk.level,
      riskScore: risk.score,
      recommendations: recommendations.sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
      }),
    };
  }

  /**
   * Generate course-level recommendations for faculty
   */
  async getCourseRecommendations(courseId) {
    const riskStudents = await predictionEngine.getAtRiskStudents(courseId);
    const courseInsights = await insightEngine.getCourseInsights(courseId);
    
    const recommendations = [];

    if (riskStudents.length > 0) {
      recommendations.push({
        type: 'warning',
        priority: 'high',
        title: `${riskStudents.length} Students At Risk`,
        message: `${riskStudents.length} student(s) in your course are at risk of falling below the attendance threshold.`,
        icon: '⚠️',
        data: riskStudents.slice(0, 5),
      });
    }

    if (courseInsights.hasData && courseInsights.overall.percentage < 70) {
      recommendations.push({
        type: 'insight',
        priority: 'medium',
        title: 'Low Course Attendance',
        message: `Overall course attendance is ${courseInsights.overall.percentage}%. Consider shorter, more engaging sessions.`,
        icon: '📊',
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        type: 'positive',
        priority: 'low',
        title: 'Course Running Well ✅',
        message: 'Attendance is healthy and no students are at immediate risk.',
        icon: '✅',
      });
    }

    return { recommendations, riskStudents: riskStudents.slice(0, 10) };
  }
}

module.exports = new RecommendationEngine();
