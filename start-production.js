#!/usr/bin/env node

/**
 * AttendEase Production Startup Script
 * Handles all common deployment issues and ensures smooth startup
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

function checkEnvironmentVariables() {
  log('\n🔍 Checking environment variables...', 'cyan');
  
  const backendEnvPath = path.join(__dirname, 'attendease-backend', '.env');
  const frontendEnvPath = path.join(__dirname, 'AttendEase', '.env');
  
  if (!checkFileExists(backendEnvPath)) {
    log('❌ Backend .env file not found!', 'red');
    log('   Please copy attendease-backend/env.example to attendease-backend/.env', 'yellow');
    return false;
  }
  
  if (!checkFileExists(frontendEnvPath)) {
    log('⚠️  Frontend .env file not found, creating from example...', 'yellow');
    const frontendEnvExample = path.join(__dirname, 'AttendEase', 'env.example');
    if (checkFileExists(frontendEnvExample)) {
      fs.copyFileSync(frontendEnvExample, frontendEnvPath);
      log('✅ Frontend .env file created', 'green');
    }
  }
  
  // Check required environment variables
  require('dotenv').config({ path: backendEnvPath });
  const requiredVars = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_INVITE_CODE'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    log(`❌ Missing required environment variables: ${missingVars.join(', ')}`, 'red');
    return false;
  }
  
  log('✅ Environment variables check passed', 'green');
  return true;
}

function checkDependencies() {
  log('\n📦 Checking dependencies...', 'cyan');
  
  const backendNodeModules = path.join(__dirname, 'attendease-backend', 'node_modules');
  const frontendNodeModules = path.join(__dirname, 'AttendEase', 'node_modules');
  
  if (!checkFileExists(backendNodeModules)) {
    log('❌ Backend dependencies not installed!', 'red');
    log('   Run: cd attendease-backend && npm install', 'yellow');
    return false;
  }
  
  if (!checkFileExists(frontendNodeModules)) {
    log('❌ Frontend dependencies not installed!', 'red');
    log('   Run: cd AttendEase && npm install', 'yellow');
    return false;
  }
  
  log('✅ Dependencies check passed', 'green');
  return true;
}

function checkDatabaseConnection() {
  log('\n🗄️  Checking database connection...', 'cyan');
  
  return new Promise((resolve) => {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    prisma.$connect()
      .then(() => {
        log('✅ Database connection successful', 'green');
        prisma.$disconnect();
        resolve(true);
      })
      .catch((error) => {
        log(`❌ Database connection failed: ${error.message}`, 'red');
        log('   Please check your DATABASE_URL and ensure PostgreSQL is running', 'yellow');
        resolve(false);
      });
  });
}

function runPrismaMigrations() {
  log('\n🔄 Running database migrations...', 'cyan');
  
  return new Promise((resolve) => {
    const migrateProcess = spawn('npx', ['prisma', 'migrate', 'deploy'], {
      cwd: path.join(__dirname, 'attendease-backend'),
      stdio: 'inherit'
    });
    
    migrateProcess.on('close', (code) => {
      if (code === 0) {
        log('✅ Database migrations completed', 'green');
        resolve(true);
      } else {
        log('❌ Database migrations failed', 'red');
        resolve(false);
      }
    });
  });
}

function generatePrismaClient() {
  log('\n🔧 Generating Prisma client...', 'cyan');
  
  return new Promise((resolve) => {
    const generateProcess = spawn('npx', ['prisma', 'generate'], {
      cwd: path.join(__dirname, 'attendease-backend'),
      stdio: 'inherit'
    });
    
    generateProcess.on('close', (code) => {
      if (code === 0) {
        log('✅ Prisma client generated', 'green');
        resolve(true);
      } else {
        log('❌ Prisma client generation failed', 'red');
        resolve(false);
      }
    });
  });
}

function buildFrontend() {
  log('\n🏗️  Building frontend...', 'cyan');
  
  return new Promise((resolve) => {
    const buildProcess = spawn('npm', ['run', 'build:prod'], {
      cwd: path.join(__dirname, 'AttendEase'),
      stdio: 'inherit'
    });
    
    buildProcess.on('close', (code) => {
      if (code === 0) {
        log('✅ Frontend build completed', 'green');
        resolve(true);
      } else {
        log('❌ Frontend build failed', 'red');
        resolve(false);
      }
    });
  });
}

function startBackend() {
  log('\n🚀 Starting backend server...', 'cyan');
  
  const backendProcess = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, 'attendease-backend'),
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' }
  });
  
  backendProcess.on('error', (error) => {
    log(`❌ Backend startup error: ${error.message}`, 'red');
  });
  
  return backendProcess;
}

function startFrontend() {
  log('\n🌐 Starting frontend server...', 'cyan');
  
  const frontendProcess = spawn('npm', ['run', 'preview:prod'], {
    cwd: path.join(__dirname, 'AttendEase'),
    stdio: 'inherit'
  });
  
  frontendProcess.on('error', (error) => {
    log(`❌ Frontend startup error: ${error.message}`, 'red');
  });
  
  return frontendProcess;
}

async function main() {
  log('🚀 AttendEase Production Startup', 'bright');
  log('================================', 'bright');
  
  try {
    // Pre-flight checks
    if (!checkEnvironmentVariables()) {
      process.exit(1);
    }
    
    if (!checkDependencies()) {
      process.exit(1);
    }
    
    // Database setup
    if (!(await checkDatabaseConnection())) {
      process.exit(1);
    }
    
    if (!(await generatePrismaClient())) {
      process.exit(1);
    }
    
    if (!(await runPrismaMigrations())) {
      process.exit(1);
    }
    
    // Build frontend
    if (!(await buildFrontend())) {
      process.exit(1);
    }
    
    // Start services
    const backendProcess = startBackend();
    const frontendProcess = startFrontend();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
      log('\n🛑 Shutting down services...', 'yellow');
      backendProcess.kill();
      frontendProcess.kill();
      process.exit(0);
    });
    
    process.on('SIGTERM', () => {
      log('\n🛑 Shutting down services...', 'yellow');
      backendProcess.kill();
      frontendProcess.kill();
      process.exit(0);
    });
    
    log('\n✅ AttendEase is running!', 'green');
    log('   Backend: http://localhost:5000', 'blue');
    log('   Frontend: http://localhost:3000', 'blue');
    log('   Health Check: http://localhost:5000/health', 'blue');
    log('\nPress Ctrl+C to stop all services', 'yellow');
    
  } catch (error) {
    log(`❌ Startup failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run the startup script
main();
