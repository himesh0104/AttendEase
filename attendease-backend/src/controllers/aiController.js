/**
 * AI Controller — Handles all AI-powered endpoints
 */

const aiOrchestrator = require('../services/aiOrchestrator');
const predictionEngine = require('../services/predictionEngine');
const insightEngine = require('../services/insightEngine');
const recommendationEngine = require('../services/recommendationEngine');
const conversationMemory = require('../services/conversationMemory');

const aiController = {
  /**
   * POST /api/ai/chat
   * AI Chat Assistant — natural language interaction with memory
   */
  async chat(req, res) {
    try {
      const { message } = req.body;
      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Message is required.' });
      }

      const userId = req.user.id;
      const userRole = req.user.role;

      const response = await aiOrchestrator.processChat(message.trim(), userId, userRole);

      res.json({ success: true, response });
    } catch (error) {
      console.error('[AI Chat Error]:', error);
      res.status(500).json({ success: false, message: 'AI processing failed. Please try again.' });
    }
  },

  /**
   * GET /api/ai/copilot
   * Attendance Copilot — "Will I be debarred?" killer feature
   */
  async copilot(req, res) {
    try {
      const userId = req.user.id;
      const { courseId } = req.query;

      const copilot = await aiOrchestrator.attendanceCopilot(userId, courseId || null);

      res.json({ success: true, copilot });
    } catch (error) {
      console.error('[AI Copilot Error]:', error);
      res.status(500).json({ success: false, message: 'Copilot analysis failed.' });
    }
  },

  /**
   * GET /api/ai/insights
   * AI-powered attendance insights
   */
  async insights(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      const { courseId } = req.query;

      let insights;
      if (courseId && (userRole === 'FACULTY' || userRole === 'ADMIN')) {
        insights = await insightEngine.getCourseInsights(courseId);
      } else if (userRole === 'ADMIN') {
        insights = await insightEngine.getSystemInsights();
      } else {
        insights = await insightEngine.getStudentInsights(userId);
      }

      res.json({ success: true, insights });
    } catch (error) {
      console.error('[AI Insights Error]:', error);
      res.status(500).json({ success: false, message: 'Insights generation failed.' });
    }
  },

  /**
   * GET /api/ai/predictions
   * Risk predictions and at-risk student detection
   */
  async predictions(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      const { courseId } = req.query;

      if (userRole === 'STUDENT') {
        const risk = await predictionEngine.calculateRiskScore(userId, courseId || null);
        const prediction = courseId
          ? await predictionEngine.predictThresholdBreach(userId, courseId)
          : null;

        return res.json({ success: true, risk, prediction });
      }

      if (courseId) {
        const atRisk = await predictionEngine.getAtRiskStudents(courseId);
        return res.json({ success: true, atRiskStudents: atRisk });
      }

      return res.json({ success: true, message: 'Provide courseId for at-risk analysis.' });
    } catch (error) {
      console.error('[AI Predictions Error]:', error);
      res.status(500).json({ success: false, message: 'Prediction analysis failed.' });
    }
  },

  /**
   * GET /api/ai/recommendations
   * Personalized actionable recommendations
   */
  async recommendations(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      const { courseId } = req.query;

      if (userRole === 'STUDENT') {
        const recs = await recommendationEngine.getStudentRecommendations(userId);
        return res.json({ success: true, ...recs });
      }

      if (courseId) {
        const recs = await recommendationEngine.getCourseRecommendations(courseId);
        return res.json({ success: true, ...recs });
      }

      return res.json({ success: true, message: 'Provide courseId for course recommendations.' });
    } catch (error) {
      console.error('[AI Recommendations Error]:', error);
      res.status(500).json({ success: false, message: 'Recommendation generation failed.' });
    }
  },

  /**
   * POST /api/ai/report
   * Generate exportable AI report
   */
  async report(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      const { type = 'weekly' } = req.body;

      const report = await aiOrchestrator.generateReport(userId, userRole, type);

      res.json({ success: true, report });
    } catch (error) {
      console.error('[AI Report Error]:', error);
      res.status(500).json({ success: false, message: 'Report generation failed.' });
    }
  },

  /**
   * POST /api/ai/search
   * Natural language search
   */
  async search(req, res) {
    try {
      const { query } = req.body;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ success: false, message: 'Search query is required.' });
      }

      const userId = req.user.id;
      const userRole = req.user.role;

      const result = await aiOrchestrator.processChat(query.trim(), userId, userRole);

      res.json({ success: true, result });
    } catch (error) {
      console.error('[AI Search Error]:', error);
      res.status(500).json({ success: false, message: 'Search failed.' });
    }
  },

  /**
   * POST /api/ai/simulate
   * What-if attendance simulator
   */
  async simulate(req, res) {
    try {
      const { classesToAttend, totalUpcoming, courseId } = req.body;
      const userId = req.user.id;

      if (classesToAttend === undefined || classesToAttend === null) {
        return res.status(400).json({ success: false, message: 'classesToAttend is required.' });
      }

      const result = await aiOrchestrator.runSimulation(userId, {
        classesToAttend: parseInt(classesToAttend),
        totalUpcoming: totalUpcoming ? parseInt(totalUpcoming) : null,
        courseId: courseId || null,
      });

      if (result.error) {
        return res.status(400).json({ success: false, message: result.error });
      }

      res.json({ success: true, simulation: result });
    } catch (error) {
      console.error('[AI Simulate Error]:', error);
      res.status(500).json({ success: false, message: 'Simulation failed.' });
    }
  },

  /**
   * POST /api/ai/simulate/batch
   * Batch simulation with multiple scenarios
   */
  async simulateBatch(req, res) {
    try {
      const userId = req.user.id;
      const { courseId } = req.body;

      const result = await aiOrchestrator.getBatchSimulation(userId, courseId || null);

      res.json({ success: true, ...result });
    } catch (error) {
      console.error('[AI Batch Simulate Error]:', error);
      res.status(500).json({ success: false, message: 'Batch simulation failed.' });
    }
  },

  /**
   * POST /api/ai/classes-needed
   * Calculate minimum classes needed to reach target
   */
  async classesNeeded(req, res) {
    try {
      const userId = req.user.id;
      const { targetPct = 75, courseId } = req.body;

      const result = await aiOrchestrator.getClassesNeeded(
        userId,
        parseInt(targetPct),
        courseId || null
      );

      res.json({ success: true, ...result });
    } catch (error) {
      console.error('[AI Classes Needed Error]:', error);
      res.status(500).json({ success: false, message: 'Calculation failed.' });
    }
  },

  /**
   * GET /api/ai/memory
   * Get conversation memory stats and history
   */
  async getMemory(req, res) {
    try {
      const userId = req.user.id;
      const stats = conversationMemory.getSessionStats(userId);
      const history = conversationMemory.getHistory(userId, 10);

      res.json({
        success: true,
        memory: {
          ...stats,
          recentMessages: history.map(msg => ({
            role: msg.role,
            content: msg.content.substring(0, 200),
            timestamp: msg.timestamp,
            type: msg.metadata?.type,
          })),
        },
      });
    } catch (error) {
      console.error('[AI Memory Error]:', error);
      res.status(500).json({ success: false, message: 'Memory retrieval failed.' });
    }
  },

  /**
   * DELETE /api/ai/memory
   * Clear conversation memory
   */
  async clearMemory(req, res) {
    try {
      const userId = req.user.id;
      conversationMemory.clearSession(userId);

      res.json({ success: true, message: 'Conversation memory cleared.' });
    } catch (error) {
      console.error('[AI Memory Clear Error]:', error);
      res.status(500).json({ success: false, message: 'Memory clear failed.' });
    }
  },
};

module.exports = aiController;
