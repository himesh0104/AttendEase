/**
 * AI Routes — All AI-powered endpoints
 * Protected by auth middleware
 */

const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// POST /api/ai/chat - AI Chat Assistant (with memory)
router.post('/chat', aiController.chat);

// GET /api/ai/copilot - Attendance Copilot
router.get('/copilot', aiController.copilot);

// GET /api/ai/insights - AI Insights
router.get('/insights', aiController.insights);

// GET /api/ai/predictions - Risk Predictions
router.get('/predictions', aiController.predictions);

// GET /api/ai/recommendations - Personalized Recommendations
router.get('/recommendations', aiController.recommendations);

// POST /api/ai/report - Generate Report
router.post('/report', aiController.report);

// POST /api/ai/search - Natural Language Search
router.post('/search', aiController.search);

// POST /api/ai/simulate - What-if Simulator
router.post('/simulate', aiController.simulate);

// POST /api/ai/simulate/batch - Batch Simulation Scenarios
router.post('/simulate/batch', aiController.simulateBatch);

// POST /api/ai/classes-needed - Classes needed calculator
router.post('/classes-needed', aiController.classesNeeded);

// GET /api/ai/memory - Get conversation memory
router.get('/memory', aiController.getMemory);

// DELETE /api/ai/memory - Clear conversation memory
router.delete('/memory', aiController.clearMemory);

module.exports = router;
