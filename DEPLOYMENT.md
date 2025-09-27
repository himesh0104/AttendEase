# AttendEase Deployment Guide

This guide will help you deploy the AttendEase application to production with zero errors.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 13+
- Git
- (Optional) Docker & Docker Compose

### 1. Environment Setup

#### Backend Environment
Create `attendease-backend/.env`:
```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/attendease"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long"

# Admin Configuration
ADMIN_INVITE_CODE="ADMIN123"

# Frontend URL (for CORS and QR code generation)
FRONTEND_URL="http://localhost:3000"

# Environment
NODE_ENV="production"

# Server Configuration
PORT=5000
```

#### Frontend Environment
Create `AttendEase/.env`:
```bash
# API Configuration
VITE_API_URL="http://localhost:5000/api"

# Supabase Configuration (if using Supabase)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"

# Environment
NODE_ENV="production"
```

### 2. Database Setup

```bash
# Create PostgreSQL database
sudo -u postgres psql
CREATE DATABASE attendease;
CREATE USER attendease_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE attendease TO attendease_user;
\q
```

### 3. Deploy with Scripts

#### Windows
```bash
# Run the deployment script
deploy.bat
```

#### Linux/macOS
```bash
# Make script executable
chmod +x deploy.sh

# Run the deployment script
./deploy.sh

# Or with database seeding
./deploy.sh --seed
```

### 4. Manual Deployment

#### Backend
```bash
cd attendease-backend
npm ci --only=production
npx prisma generate
npx prisma migrate deploy
npm start
```

#### Frontend
```bash
cd AttendEase
npm ci
npm run build:prod
# Serve the dist folder with a web server
```

## 🐳 Docker Deployment

### Using Docker Compose
```bash
# Create .env file for Docker
echo "POSTGRES_PASSWORD=your_secure_password" > .env
echo "JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters" >> .env
echo "ADMIN_INVITE_CODE=ADMIN123" >> .env

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f
```

### Individual Docker Containers
```bash
# Build and run backend
cd attendease-backend
docker build -t attendease-backend .
docker run -p 5000:5000 --env-file .env attendease-backend

# Build and run frontend
cd AttendEase
docker build -t attendease-frontend .
docker run -p 3000:80 attendease-frontend
```

## 🔧 Production Optimizations

### Backend Optimizations
- ✅ Environment variable validation
- ✅ CORS configuration for production
- ✅ Error handling and logging
- ✅ Health check endpoints
- ✅ PM2 process management
- ✅ Graceful shutdown handling

### Frontend Optimizations
- ✅ Code splitting and chunking
- ✅ Asset optimization
- ✅ Production build configuration
- ✅ Environment variable support
- ✅ Nginx configuration for SPA routing

### Mobile App Optimizations
- ✅ Environment variable configuration
- ✅ Production API URL support
- ✅ Error handling for network issues

## 📊 Monitoring & Maintenance

### Health Checks
- Backend: `GET http://localhost:5000/health`
- Frontend: `GET http://localhost:3000`

### Logs
```bash
# PM2 logs
pm2 logs attendease-backend

# Docker logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Database Maintenance
```bash
# Backup database
pg_dump attendease > backup_$(date +%Y%m%d_%H%M%S).sql

# Run migrations
cd attendease-backend
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset --force
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connection
psql -h localhost -U attendease_user -d attendease
```

#### 2. CORS Errors
- Ensure `FRONTEND_URL` is set correctly in backend `.env`
- Check that frontend URL matches the CORS configuration

#### 3. Build Failures
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
npm run clean
npm run build:prod
```

#### 4. Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Environment Variables Checklist
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `JWT_SECRET` - 32+ character secret key
- [ ] `ADMIN_INVITE_CODE` - Admin registration code
- [ ] `FRONTEND_URL` - Frontend application URL
- [ ] `NODE_ENV` - Set to "production"
- [ ] `VITE_API_URL` - Backend API URL for frontend

## 🔒 Security Considerations

### Production Security
- Use strong, unique passwords
- Enable HTTPS/SSL certificates
- Configure firewall rules
- Regular security updates
- Database access restrictions
- Environment variable protection

### Recommended Production Setup
1. Use a reverse proxy (Nginx)
2. Enable SSL/TLS certificates
3. Configure proper CORS policies
4. Set up monitoring and alerting
5. Implement backup strategies
6. Use environment-specific configurations

## 📱 Mobile App Deployment

### Expo Build
```bash
cd attendease-mobile

# Configure for production
export EXPO_PUBLIC_API_URL="https://your-api-domain.com/api"

# Build for Android
expo build:android

# Build for iOS
expo build:ios
```

### Environment Configuration
Update `app.config.js`:
```javascript
extra: {
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || 'https://your-api-domain.com/api',
}
```

## ✅ Deployment Checklist

- [ ] Environment variables configured
- [ ] Database created and migrated
- [ ] Dependencies installed
- [ ] Applications built successfully
- [ ] Services started and healthy
- [ ] CORS configured correctly
- [ ] SSL certificates installed (production)
- [ ] Monitoring configured
- [ ] Backup strategy implemented
- [ ] Security measures in place

## 🆘 Support

If you encounter any issues during deployment:

1. Check the logs for error messages
2. Verify all environment variables are set
3. Ensure all services are running
4. Check network connectivity
5. Review the troubleshooting section above

For additional support, please check the project documentation or create an issue in the repository.
