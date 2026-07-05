require('dotenv').config();

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_INVITE_CODE'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('Please check your .env file and ensure all required variables are set.');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pinoHttp = require('pino-http');
const logger = require('./src/utils/logger');
const prisma = require('./src/lib/prisma');

if (process.env.NODE_ENV === 'production') {
  // Disable debug logging in production
  console.log = () => {};
}

// Initialize Express app
const app = express();

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  // Hardcoded production frontends
  'https://attend-ease-steel.vercel.app',
  'https://attendease-six.vercel.app',
  process.env.FRONTEND_URL,
  process.env.MOBILE_APP_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true
}));

// Explicitly handle CORS preflight for all routes
app.options('*', cors());
app.use(helmet());
app.use(pinoHttp({ logger }));

// Body parser middleware
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const facultyRoutes = require('./src/routes/facultyRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const adminPromotionRoutes = require('./src/routes/adminPromotionRoutes');
const authMiddleware = require('./src/middleware/authMiddleware');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorMiddleware');
const { startCronJobs } = require('./src/services/cronService');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/student', authMiddleware, studentRoutes);
app.use('/api/faculty', authMiddleware, facultyRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);
app.use('/api/admin-promotion', adminPromotionRoutes);

// Simple API health check (scoped under /api for frontend baseURL convenience)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    res.json({ 
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed',
      database: 'disconnected'
    });
  }
});

// Detailed health check
app.get('/health/detailed', async (req, res) => {
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbTime = Date.now() - dbStart;
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: {
        status: 'connected',
        responseTime: `${dbTime}ms`
      },
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: 'disconnected'
    });
  }
});

// 404 handler
app.use((req, res) => {
  console.log(`404 - Not Found: ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Log error details
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(isDevelopment && { 
      error: err.stack,
      details: err
    })
  });
});

// List all registered routes for debugging// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../AttendEase/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../AttendEase/dist/index.html'));
  });
}

const SPPU_CURRICULUM = require('./src/utils/sppu-curriculum');
app.get('/api/curriculum', (req, res) => {
  res.json({ success: true, data: SPPU_CURRICULUM });
});

if (process.env.NODE_ENV !== 'production') {
  app._router.stack.forEach(function(r){
    if (r.route && r.route.path){
      console.log('Registered route:', r.route.path)
    }
  })
}

// Start server
// Start cron jobs
startCronJobs();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT. Graceful shutdown...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM. Graceful shutdown...');
  schedulerService.stop();
  process.exit(0);
}); 