require('dotenv').config();

const express = require('express');
const cors = require('cors');
const prisma = require('./src/lib/prisma');

// Debug loader - log every file being loaded
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function (path) {
  console.log("Requiring:", path);
  return originalRequire.apply(this, arguments);
};

const fs = require('fs');
const originalReadFileSync = fs.readFileSync;
fs.readFileSync = function (path, options) {
  console.log("Reading file:", path);
  return originalReadFileSync.apply(this, arguments);
};

// Initialize Express app
const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5000', 'http://10.197.34.198:5000', 'http://10.197.34.198:*'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const facultyRoutes = require('./src/routes/facultyRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const adminPromotionRoutes = require('./src/routes/adminPromotionRoutes');
const authMiddleware = require('./src/middleware/authMiddleware');
const schedulerService = require('./src/services/schedulerService');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/student', authMiddleware, studentRoutes);
app.use('/api/faculty', authMiddleware, facultyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-promotion', adminPromotionRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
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
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// List all registered routes for debugging
app._router.stack.forEach(function(r){
  if (r.route && r.route.path){
    console.log('Registered route:', r.route.path)
  }
})

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
  
  // Start the background scheduler for processing expired QR sessions
  // Check every 5 minutes for expired sessions
  schedulerService.start(5);
  console.log('Background scheduler started - checking for expired QR sessions every 5 minutes');
});

// Graceful shutdown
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