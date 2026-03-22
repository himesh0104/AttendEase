/**
 * AI Orchestrator — Central Intelligence Router
 * 
 * All AI tasks flow through here. Maintains context consistency,
 * integrates conversation memory, and routes to the appropriate engine.
 */

const predictionEngine = require('./predictionEngine');
const insightEngine = require('./insightEngine');
const recommendationEngine = require('./recommendationEngine');
const simulatorEngine = require('./simulatorEngine');
const conversationMemory = require('./conversationMemory');
const nlQueryParser = require('./nlQueryParser');
const { eventBus, EVENTS } = require('./eventBus');
const prisma = require('../lib/prisma');

class AIOrchestrator {
  constructor() {
    this.registerEventHandlers();
  }

  /**
   * Register event-driven AI handlers
   */
  registerEventHandlers() {
    // When attendance is marked → recalculate risk + generate alerts
    eventBus.on(EVENTS.ATTENDANCE_MARKED, async ({ studentId, courseId, status }) => {
      try {
        const risk = await predictionEngine.calculateRiskScore(studentId, courseId);
        
        if (risk.level === 'critical' || risk.level === 'high') {
          eventBus.emit(EVENTS.RISK_DETECTED, {
            studentId,
            courseId,
            riskLevel: risk.level,
            riskScore: risk.score,
            attendancePct: risk.attendancePct,
          });
        }

        if (risk.attendancePct < 75) {
          eventBus.emit(EVENTS.THRESHOLD_BREACH, {
            studentId,
            courseId,
            currentPct: risk.attendancePct,
            threshold: 75,
          });
        }

        return risk;
      } catch (error) {
        console.error('[AIOrchestrator] Error processing attendance event:', error.message);
      }
    });
  }

  /**
   * Attendance Copilot — "Will I be debarred?"
   */
  async attendanceCopilot(studentId, courseId = null) {
    const [risk, prediction, recommendations, insights] = await Promise.all([
      predictionEngine.calculateRiskScore(studentId, courseId),
      courseId 
        ? predictionEngine.predictThresholdBreach(studentId, courseId)
        : Promise.resolve(null),
      recommendationEngine.getStudentRecommendations(studentId),
      insightEngine.getStudentInsights(studentId),
    ]);

    const copilot = {
      status: this.getCopilotStatus(risk),
      riskScore: risk.score,
      riskLevel: risk.level,
      currentAttendance: risk.attendancePct,
      prediction: prediction || {
        message: 'Select a specific course for detailed predictions.',
      },
      topRecommendation: recommendations.recommendations?.[0] || null,
      streaks: insights.streaks || null,
      trend: risk.factors?.recentTrend || 'stable',
      summary: this.generateCopilotSummary(risk, prediction, insights),
    };

    // Store copilot data in memory for context
    conversationMemory.setContext(studentId, 'lastCopilot', {
      riskScore: risk.score,
      riskLevel: risk.level,
      attendancePct: risk.attendancePct,
      timestamp: Date.now(),
    });

    return copilot;
  }

  getCopilotStatus(risk) {
    switch (risk.level) {
      case 'critical': return { emoji: '🚨', label: 'Critical', color: '#EF4444' };
      case 'high': return { emoji: '⚠️', label: 'At Risk', color: '#F59E0B' };
      case 'medium': return { emoji: '📊', label: 'Needs Attention', color: '#3B82F6' };
      case 'low': return { emoji: '✅', label: 'Good Standing', color: '#10B981' };
      case 'safe': return { emoji: '🛡️', label: 'Safe', color: '#10B981' };
      default: return { emoji: '📊', label: 'No Data', color: '#6B7280' };
    }
  }

  generateCopilotSummary(risk, prediction, insights) {
    const parts = [];
    
    parts.push(`Current attendance: ${risk.attendancePct}%`);
    
    if (prediction) {
      if (prediction.classesNeeded > 0) {
        parts.push(`You need to attend ${prediction.classesNeeded} of your next ${prediction.remainingClasses} classes to stay above ${prediction.threshold}%`);
      }
      parts.push(prediction.message);
    }

    if (insights.streaks?.currentStreak > 0) {
      parts.push(`Current streak: ${insights.streaks.currentStreak} classes`);
    }

    return parts.join('\n');
  }

  /**
   * AI Chat — Process natural language queries with memory
   */
  async processChat(message, userId, userRole) {
    const lowerMessage = message.toLowerCase();

    // Store user message in memory
    conversationMemory.addMessage(userId, 'user', message);

    // Get context for personalized response
    const contextSummary = conversationMemory.buildContextSummary(userId);

    let response;

    // What-if simulator intent
    if (this.matchesIntent(lowerMessage, ['what if', 'if i attend', 'if i go to', 'simulate', 'what happens'])) {
      response = await this._handleSimulatorChat(lowerMessage, userId);
    }
    // Risk/debarment intent
    else if (this.matchesIntent(lowerMessage, ['debarred', 'will i be', 'am i at risk', 'risk'])) {
      const copilot = await this.attendanceCopilot(userId);
      response = {
        type: 'copilot',
        message: copilot.summary,
        data: copilot,
      };
    }
    // Attendance stats intent
    else if (this.matchesIntent(lowerMessage, ['attendance this week', 'my attendance', 'show attendance', 'how is my'])) {
      const insights = await insightEngine.getStudentInsights(userId);
      const recent = insights.weeklyTrend?.slice(-1)?.[0];
      response = {
        type: 'stats',
        message: recent
          ? `This week: ${recent.present}/${recent.total} classes attended (${recent.percentage}%)`
          : `Overall: ${insights.overall?.percentage}% attendance rate`,
        data: insights.overall,
      };
    }
    // At-risk students intent (faculty/admin)
    else if (this.matchesIntent(lowerMessage, ['at risk', 'risk students', 'who is at risk', 'risky'])) {
      response = await this._handleRiskQuery(userId, userRole);
    }
    // Recommendation intent
    else if (this.matchesIntent(lowerMessage, ['suggest', 'recommendation', 'improve', 'help me', 'what should'])) {
      const recs = await recommendationEngine.getStudentRecommendations(userId);
      response = {
        type: 'recommendations',
        message: recs.recommendations.map(r => `${r.icon} ${r.message}`).join('\n'),
        data: recs,
      };
    }
    // Report intent
    else if (this.matchesIntent(lowerMessage, ['report', 'summary', 'generate report'])) {
      const insights = await insightEngine.getStudentInsights(userId);
      response = {
        type: 'report',
        message: `📊 Attendance Report\nOverall: ${insights.overall?.percentage}%\nTotal classes: ${insights.overall?.total}\nPresent: ${insights.overall?.present}\nAbsent: ${insights.overall?.absent}`,
        data: insights,
      };
    }
    // Trend/pattern intent
    else if (this.matchesIntent(lowerMessage, ['trend', 'pattern', 'analysis'])) {
      const insights = await insightEngine.getStudentInsights(userId);
      const trend = insights.weeklyTrend?.slice(-4);
      response = {
        type: 'trend',
        message: trend?.length > 0
          ? `📈 Trend (last 4 weeks): ${trend.map(w => `${w.weekStart}: ${w.percentage}%`).join(' → ')}`
          : 'Not enough data to show trends yet.',
        data: { weeklyTrend: trend, anomalies: insights.anomalies },
      };
    }
    // Natural language search (threshold-based)
    else if (this.matchesIntent(lowerMessage, ['below', 'less than', 'under', 'above', 'over', 'show students'])) {
      response = await this._handleNLSearch(message, userId, userRole);
    }
    // Classes needed intent
    else if (this.matchesIntent(lowerMessage, ['how many classes', 'classes needed', 'need to attend', 'classes do i need'])) {
      const needed = await simulatorEngine.classesNeededFor(userId);
      response = {
        type: 'simulator',
        message: needed.message,
        data: needed,
      };
    }
    // Default: contextual response
    else {
      response = await this._handleDefault(userId, userRole, contextSummary);
    }

    // Store assistant response in memory
    conversationMemory.addMessage(userId, 'assistant', response.message, { type: response.type });

    // Add memory indicator to response
    response.memory = {
      hasHistory: contextSummary.hasHistory,
      messageCount: contextSummary.messageCount,
      recentTopics: contextSummary.recentTopics,
    };

    return response;
  }

  /**
   * Handle what-if simulator queries from chat
   */
  async _handleSimulatorChat(message, userId) {
    // Try to extract number of classes from message
    const match = message.match(/(\d+)\s*(?:class|classes|sessions?|lectures?)/i);
    const classesToAttend = match ? parseInt(match[1]) : 5;

    // Extract total upcoming if mentioned
    const totalMatch = message.match(/(?:of|out of|from)\s+(\d+)/i);
    const totalUpcoming = totalMatch ? parseInt(totalMatch[1]) : Math.max(classesToAttend, 10);

    const result = await simulatorEngine.simulate(userId, {
      classesToAttend,
      totalUpcoming,
    });

    if (result.error) {
      return { type: 'simulator', message: result.error, data: null };
    }

    const msg = [
      `🔮 What-If Simulation: Attend ${classesToAttend} of next ${totalUpcoming} classes`,
      ``,
      `Current: ${result.current.attendancePct}% (${result.current.riskLevel})`,
      `Projected: ${result.projected.attendancePct}% (${result.projected.riskLevel})`,
      `Change: ${result.delta.attendanceChange > 0 ? '+' : ''}${result.delta.attendanceChange}%`,
      ``,
      `${result.recommendation.emoji} ${result.recommendation.message}`,
      result.thresholdAnalysis.message,
    ].join('\n');

    return { type: 'simulator', message: msg, data: result };
  }

  /**
   * Handle risk queries (role-aware)
   */
  async _handleRiskQuery(userId, userRole) {
    if (userRole === 'STUDENT') {
      const copilot = await this.attendanceCopilot(userId);
      return { type: 'copilot', message: copilot.summary, data: copilot };
    }

    const courses = await prisma.course.findMany({
      where: userRole === 'FACULTY' ? { faculty_id: userId } : {},
      take: 5,
    });
    const allRisk = [];
    for (const course of courses) {
      const risk = await predictionEngine.getAtRiskStudents(course.id);
      allRisk.push(...risk.map(r => ({ ...r, courseName: course.name })));
    }
    return {
      type: 'risk_report',
      message: allRisk.length > 0
        ? `${allRisk.length} students are at risk across your courses.`
        : 'No students currently at critical risk.',
      data: allRisk.slice(0, 10),
    };
  }

  /**
   * Handle natural language search with NL parser
   */
  async _handleNLSearch(message, userId, userRole) {
    const parsed = nlQueryParser.parse(message);

    if (parsed.threshold) {
      return await this.searchByThreshold(
        parsed.threshold.value || 75,
        userRole,
        userId
      );
    }

    // Fallback to basic search
    return await this.searchByThreshold(75, userRole, userId);
  }

  /**
   * Default contextual response
   */
  async _handleDefault(userId, userRole, contextSummary) {
    if (userRole === 'STUDENT') {
      // If user has been asking about risk, follow up
      if (contextSummary.recentTopics.includes('risk') || contextSummary.recentTopics.includes('prediction')) {
        const copilot = await this.attendanceCopilot(userId);
        return {
          type: 'general',
          message: `Here's your latest status:\n${copilot.summary}\n\nTry: "What if I attend next 5 classes?" or "How many classes do I need?"`,
          data: copilot,
        };
      }

      const copilot = await this.attendanceCopilot(userId);
      const greeting = conversationMemory.getPersonalizedGreeting(userId);
      return {
        type: 'general',
        message: `${greeting}\n\n📊 Quick stats: ${copilot.currentAttendance}% attendance | Risk: ${copilot.riskLevel}\n\nTry asking:\n• "Will I be debarred?"\n• "What if I attend next 5 classes?"\n• "Show my recommendations"`,
        data: copilot,
      };
    }

    return {
      type: 'general',
      message: 'I can help you with:\n• "Show students at risk"\n• "Generate attendance report"\n• "Show attendance trends"\n• "Students below 75%"\n\nWhat would you like to know?',
    };
  }

  /**
   * Natural language search by threshold
   */
  async searchByThreshold(threshold, userRole, userId) {
    if (userRole === 'STUDENT') {
      const risk = await predictionEngine.calculateRiskScore(userId);
      return {
        type: 'search',
        message: risk.attendancePct < threshold
          ? `Yes, your attendance (${risk.attendancePct}%) is below ${threshold}%.`
          : `No, your attendance (${risk.attendancePct}%) is above ${threshold}%.`,
        data: risk,
      };
    }

    const courses = await prisma.course.findMany({
      where: userRole === 'FACULTY' ? { faculty_id: userId } : {},
      include: { students: { select: { id: true, name: true, roll_number: true } } },
      take: 10,
    });

    const results = [];
    for (const course of courses) {
      for (const student of course.students) {
        const risk = await predictionEngine.calculateRiskScore(student.id, course.id);
        if (risk.attendancePct < threshold) {
          results.push({
            name: student.name,
            rollNumber: student.roll_number,
            attendance: risk.attendancePct,
            course: course.name,
          });
        }
      }
    }

    return {
      type: 'search',
      message: `Found ${results.length} student(s) below ${threshold}% attendance.`,
      data: results.slice(0, 20),
    };
  }

  matchesIntent(message, keywords) {
    return keywords.some(k => message.includes(k));
  }

  /**
   * Run what-if simulation via API
   */
  async runSimulation(studentId, params) {
    return await simulatorEngine.simulate(studentId, params);
  }

  /**
   * Get classes needed to reach target
   */
  async getClassesNeeded(studentId, targetPct, courseId) {
    return await simulatorEngine.classesNeededFor(studentId, targetPct, courseId);
  }

  /**
   * Get batch simulation scenarios
   */
  async getBatchSimulation(studentId, courseId) {
    return await simulatorEngine.batchSimulate(studentId, courseId);
  }

  /**
   * Generate exportable report data
   */
  async generateReport(userId, userRole, reportType = 'weekly') {
    if (userRole === 'STUDENT') {
      const [insights, risk, recs] = await Promise.all([
        insightEngine.getStudentInsights(userId),
        predictionEngine.calculateRiskScore(userId),
        recommendationEngine.getStudentRecommendations(userId),
      ]);

      return {
        type: 'student_report',
        generatedAt: new Date().toISOString(),
        overview: insights.overall,
        riskAssessment: { score: risk.score, level: risk.level, factors: risk.factors },
        weeklyTrend: insights.weeklyTrend,
        courseBreakdown: insights.courseBreakdown,
        recommendations: recs.recommendations,
        streaks: insights.streaks,
      };
    }

    const systemInsights = await insightEngine.getSystemInsights();
    return {
      type: 'system_report',
      generatedAt: new Date().toISOString(),
      ...systemInsights,
    };
  }
}

module.exports = new AIOrchestrator();
