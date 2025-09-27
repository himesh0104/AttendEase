#!/bin/bash

# AttendEase Production Deployment Script
set -e

echo "🚀 Starting AttendEase Production Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if .env files exist
check_env_files() {
    print_status "Checking environment files..."
    
    if [ ! -f "attendease-backend/.env" ]; then
        print_error "Backend .env file not found!"
        print_warning "Please copy attendease-backend/env.example to attendease-backend/.env and configure it"
        exit 1
    fi
    
    if [ ! -f "AttendEase/.env" ]; then
        print_warning "Frontend .env file not found, creating from example..."
        cp AttendEase/env.example AttendEase/.env
    fi
    
    print_status "Environment files check complete ✓"
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    
    # Backend dependencies
    print_status "Installing backend dependencies..."
    cd attendease-backend
    npm ci --only=production
    cd ..
    
    # Frontend dependencies
    print_status "Installing frontend dependencies..."
    cd AttendEase
    npm ci
    cd ..
    
    # Mobile dependencies
    print_status "Installing mobile dependencies..."
    cd attendease-mobile
    npm ci
    cd ..
    
    print_status "Dependencies installation complete ✓"
}

# Setup database
setup_database() {
    print_status "Setting up database..."
    
    cd attendease-backend
    
    # Generate Prisma client
    print_status "Generating Prisma client..."
    npx prisma generate
    
    # Run migrations
    print_status "Running database migrations..."
    npx prisma migrate deploy
    
    # Optional: Seed database
    if [ "$1" = "--seed" ]; then
        print_status "Seeding database..."
        npx prisma db seed
    fi
    
    cd ..
    print_status "Database setup complete ✓"
}

# Build applications
build_applications() {
    print_status "Building applications..."
    
    # Build frontend
    print_status "Building frontend..."
    cd AttendEase
    npm run build:prod
    cd ..
    
    print_status "Build complete ✓"
}

# Start services
start_services() {
    print_status "Starting services..."
    
    # Start backend
    print_status "Starting backend service..."
    cd attendease-backend
    if command -v pm2 &> /dev/null; then
        pm2 start server.js --name "attendease-backend"
        pm2 save
    else
        print_warning "PM2 not found, starting with node directly"
        nohup node server.js > ../backend.log 2>&1 &
    fi
    cd ..
    
    print_status "Services started ✓"
}

# Health check
health_check() {
    print_status "Performing health check..."
    
    # Wait for backend to start
    sleep 5
    
    # Check backend health
    if curl -f http://localhost:5000/health > /dev/null 2>&1; then
        print_status "Backend health check passed ✓"
    else
        print_error "Backend health check failed!"
        exit 1
    fi
    
    print_status "Health check complete ✓"
}

# Main deployment function
main() {
    print_status "AttendEase Production Deployment Started"
    print_status "========================================"
    
    # Parse arguments
    SEED_DB=false
    if [ "$1" = "--seed" ]; then
        SEED_DB=true
    fi
    
    # Run deployment steps
    check_env_files
    install_dependencies
    setup_database $([ "$SEED_DB" = true ] && echo "--seed")
    build_applications
    start_services
    health_check
    
    print_status "========================================"
    print_status "🎉 Deployment completed successfully!"
    print_status "Backend: http://localhost:5000"
    print_status "Frontend: http://localhost:3000"
    print_status "========================================"
}

# Run main function with all arguments
main "$@"
