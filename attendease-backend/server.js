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
const prisma = require('./src/lib/prisma');

if (process.env.NODE_ENV === 'production') {
  // Disable debug logging in production
  console.log = () => {};
}

// Initialize Express app
const app = express();

// CORS configuration (runs before all routes)
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:5000',
      'https://attend-ease-steel.vercel.app',
      'https://attendease-six.vercel.app',
      process.env.FRONTEND_URL,
      process.env.MOBILE_APP_URL
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`🚫 Blocked by CORS: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Fallback headers to ensure Vercel never drops CORS headers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://attend-ease-steel.vercel.app');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const facultyRoutes = require('./src/routes/facultyRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const adminPromotionRoutes = require('./src/routes/adminPromotionRoutes');
const authMiddleware = require('./src/middleware/authMiddleware');
const schedulerService = require('./src/services/schedulerService');

// Use routes (support both direct server and Vercel serverless at /api)
app.use('/api/auth', authRoutes);
app.use('/api/student', authMiddleware, studentRoutes);
app.use('/api/faculty', authMiddleware, facultyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-promotion', adminPromotionRoutes);

if (process.env.VERCEL) {
  app.use('/auth', authRoutes);
  app.use('/student', authMiddleware, studentRoutes);
  app.use('/faculty', authMiddleware, facultyRoutes);
  app.use('/admin', adminRoutes);
  app.use('/admin-promotion', adminPromotionRoutes);
}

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
  
  res.header('Access-Control-Allow-Origin', 'https://attend-ease-steel.vercel.app');
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');

  const origin = req.headers.origin;
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:5000',
    'https://attend-ease-steel.vercel.app',
    'https://attendease-six.vercel.app',
    process.env.FRONTEND_URL,
    process.env.MOBILE_APP_URL
  ].filter(Boolean);
  if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(isDevelopment && { 
      error: err.stack,
      details: err
    })
  });
});

// List all registered routes for debugging (development only)
if (process.env.NODE_ENV !== 'production') {
  app._router.stack.forEach(function(r){
    if (r.route && r.route.path){
      console.log('Registered route:', r.route.path)
    }
  })
}

// Export app for Vercel serverless; start server only when not running on Vercel
if (process.env.VERCEL) {
  module.exports = app;
} else {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
    
    // Start the background scheduler for processing expired QR sessions
    // Check every 5 minutes for expired sessions
    schedulerService.start(5);
    console.log('Background scheduler started - checking for expired QR sessions every 5 minutes');
  });

  // Graceful shutdown (local/serverful only)
  process.on('SIGINT', () => {
    console.log('\nReceived SIGINT. Graceful shutdown...');
    schedulerService.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\nReceived SIGTERM. Graceful shutdown...');
    schedulerService.stop();
    process.exit(0);
  });
}