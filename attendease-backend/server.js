require('dotenv').config();

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_INVITE_CODE'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

const logger = require('./src/lib/logger');

if (missingEnvVars.length > 0) {
  logger.error('❌ Missing required environment variables: ' + missingEnvVars.join(', '));
  logger.error('Please check your .env file and ensure all required variables are set.');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const http = require('http');
const prisma = require('./src/lib/prisma');
const { generalLimiter, authLimiter, aiLimiter } = require('./src/middleware/rateLimiter');
const socketManager = require('./src/services/socketManager');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'https://attend-ease-steel.vercel.app',
  'https://attendease-six.vercel.app',
  process.env.FRONTEND_URL,
  process.env.MOBILE_APP_URL,
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (e.g., mobile apps, curl)
    if (!origin) return callback(null, true);
    
    // Allow any localhost or local network IP for development flexibility
    if (
      origin.startsWith('http://localhost:') || 
      origin.startsWith('http://127.0.0.1:') || 
      origin.startsWith('http://192.168.') || 
      allowedOrigins.includes(origin)
    ) {
      callback(null, true);
    } else {
      console.warn(`🚫 Blocked by CORS: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-client-type', 'x-device-id', 'Accept'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

const pinoHttp = require('pino-http');

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(pinoHttp({ logger }));

// Apply general rate limiter to all routes
app.use(generalLimiter);

// Request logging (handled by pino-http now)

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const facultyRoutes = require('./src/routes/facultyRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const adminPromotionRoutes = require('./src/routes/adminPromotionRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const authMiddleware = require('./src/middleware/authMiddleware');
const schedulerService = require('./src/services/schedulerService');

// Initialize AI orchestrator (registers event handlers)
require('./src/services/aiOrchestrator');

// Use routes with rate limiting per category
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/student', authMiddleware, studentRoutes);
app.use('/api/faculty', authMiddleware, facultyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-promotion', adminPromotionRoutes);
app.use('/api/ai', authMiddleware, aiLimiter, aiRoutes);

if (process.env.VERCEL) {
  app.use('/auth', authLimiter, authRoutes);
  app.use('/student', authMiddleware, studentRoutes);
  app.use('/faculty', authMiddleware, facultyRoutes);
  app.use('/admin', adminRoutes);
  app.use('/admin-promotion', adminPromotionRoutes);
}

// Health check endpoints
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'ok', uptime: process.uptime(), ts: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'degraded', db: 'unreachable' });
  }
});

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const socketStats = socketManager.getStats();
    
    res.json({ 
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: 'connected',
      websocket: {
        connections: socketStats.totalConnections,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed',
      database: 'disconnected',
    });
  }
});

app.get('/health/detailed', async (req, res) => {
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbTime = Date.now() - dbStart;
    const socketStats = socketManager.getStats();
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: {
        status: 'connected',
        responseTime: `${dbTime}ms`,
      },
      websocket: socketStats,
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: 'disconnected',
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Centralized error handler
app.use((err, req, res, _next) => {
  logger.error({
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.url,
    method: req.method,
  }, 'Error handled by middleware');

  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
  }

  if (err.name === 'ApiError') {
    return res.status(err.statusCode || 500).json({
      success: false,
      error: {
        message: err.message,
        code: err.code
      }
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      message: 'Internal Server Error',
      code: 'INTERNAL_ERROR'
    }
  });
});

// Export for Vercel and tests; start server locally otherwise
if (process.env.VERCEL || process.env.NODE_ENV === 'test') {
  module.exports = app;
} else {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    logger.info(`\n🚀 Server running on port ${PORT}`);
    logger.info(`📡 API: http://localhost:${PORT}/api`);
    logger.info(`❤️  Health: http://localhost:${PORT}/health`);

    // Initialize WebSocket
    socketManager.initialize(server);
    logger.info(`🔌 WebSocket initialized`);
    
    // Start background scheduler
    schedulerService.start(5);
    logger.info(`⏰ Scheduler running (5min interval)\n`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`\n${signal} received. Shutting down gracefully...`);
    schedulerService.stop();
    server.close(async () => {
      await prisma.$disconnect();
      logger.info('Server closed');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}