@echo off
REM AttendEase Production Deployment Script for Windows
setlocal enabledelayedexpansion

echo 🚀 Starting AttendEase Production Deployment...

REM Check if .env files exist
echo [INFO] Checking environment files...

if not exist "attendease-backend\.env" (
    echo [ERROR] Backend .env file not found!
    echo [WARNING] Please copy attendease-backend\env.example to attendease-backend\.env and configure it
    pause
    exit /b 1
)

if not exist "AttendEase\.env" (
    echo [WARNING] Frontend .env file not found, creating from example...
    copy "AttendEase\env.example" "AttendEase\.env"
)

echo [INFO] Environment files check complete ✓

REM Install dependencies
echo [INFO] Installing dependencies...

REM Backend dependencies
echo [INFO] Installing backend dependencies...
cd attendease-backend
call npm ci --only=production
cd ..

REM Frontend dependencies
echo [INFO] Installing frontend dependencies...
cd AttendEase
call npm ci
cd ..

REM Mobile dependencies
echo [INFO] Installing mobile dependencies...
cd attendease-mobile
call npm ci
cd ..

echo [INFO] Dependencies installation complete ✓

REM Setup database
echo [INFO] Setting up database...
cd attendease-backend

REM Generate Prisma client
echo [INFO] Generating Prisma client...
call npx prisma generate

REM Run migrations
echo [INFO] Running database migrations...
call npx prisma migrate deploy

cd ..
echo [INFO] Database setup complete ✓

REM Build applications
echo [INFO] Building applications...

REM Build frontend
echo [INFO] Building frontend...
cd AttendEase
call npm run build:prod
cd ..

echo [INFO] Build complete ✓

REM Start services
echo [INFO] Starting services...

REM Start backend
echo [INFO] Starting backend service...
cd attendease-backend
start "AttendEase Backend" cmd /k "node server.js"
cd ..

echo [INFO] Services started ✓

echo [INFO] ========================================
echo [INFO] 🎉 Deployment completed successfully!
echo [INFO] Backend: http://localhost:5000
echo [INFO] Frontend: http://localhost:3000
echo [INFO] ========================================
pause
