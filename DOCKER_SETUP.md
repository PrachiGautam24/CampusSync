# Docker Setup Guide for CampusSync

## 📦 What's Included

This Docker setup provides:
- **Backend Container** (Node.js + Express API)
- **Frontend Container** (Expo Web)
- **Network** (Bridge network for container communication)
- **Health Checks** (Automatic backend health monitoring)
- **Hot Reload** (Development mode with live code updates)

## 🚀 Quick Start

### Prerequisites
- Docker installed ([Install Docker](https://docs.docker.com/get-docker/))
- Docker Compose installed (usually comes with Docker Desktop)

### 1. Setup Environment Variables

#### Option A: Use Existing .env
```bash
# Copy your backend .env to .env.docker.local
cp backend/.env .env.docker.local
```

#### Option B: Create New
```bash
# Copy the template
cp .env.docker .env.docker.local

# Edit with your actual values
nano .env.docker.local
```

**Required Variables:**
```env
MONGODB_URI=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/campussync
JWT_SECRET=your_secret_key_minimum_32_characters
```

### 2. Build and Run (Production)

```bash
# Build images
docker-compose build

# Start containers
docker-compose --env-file .env.docker.local up

# Or run in background (detached mode)
docker-compose --env-file .env.docker.local up -d
```

### 3. Development Mode (Hot Reload)

```bash
# Use development compose file
docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up

# Or in background
docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up -d
```

## 🌐 Access the Application

Once running, access:
- **Frontend**: http://localhost:8081
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health
- **API Docs**: http://localhost:5000/api

## 🛠️ Docker Commands

### Basic Operations

```bash
# View running containers
docker-compose ps

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs backend
docker-compose logs frontend

# Follow logs (live)
docker-compose logs -f

# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Restart specific service
docker-compose restart backend
```

### Rebuild After Code Changes

```bash
# Rebuild specific service
docker-compose build backend
docker-compose build frontend

# Rebuild and restart
docker-compose up -d --build

# Force rebuild (no cache)
docker-compose build --no-cache
```

### Execute Commands in Container

```bash
# Open shell in backend container
docker exec -it campussync-backend sh

# Run npm commands in backend
docker exec -it campussync-backend npm run test

# Check backend logs
docker exec -it campussync-backend cat /app/logs/app.log
```

## 📋 Container Details

### Backend Container
- **Base Image**: node:18-alpine
- **Port**: 5000
- **Working Dir**: /app
- **Health Check**: Every 30s
- **Restart Policy**: unless-stopped

### Frontend Container
- **Base Image**: node:18-alpine
- **Ports**: 8081, 19000-19002
- **Working Dir**: /app
- **Hot Reload**: Enabled in dev mode

## 🔧 Configuration Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Production configuration |
| `docker-compose.dev.yml` | Development configuration with hot reload |
| `backend/Dockerfile` | Backend container definition |
| `Dockerfile` | Frontend container definition |
| `.env.docker` | Environment variables template |
| `.env.docker.local` | Your actual env vars (git-ignored) |
| `.dockerignore` | Files to exclude from frontend image |
| `backend/.dockerignore` | Files to exclude from backend image |

## 🔒 Security Notes

### Git Ignore
The following files are automatically ignored by git:
- `.env.docker.local` - Your actual credentials
- `docker-compose.override.yml` - Local overrides

### What's Safe to Commit
- ✅ `docker-compose.yml` - Production config (no secrets)
- ✅ `docker-compose.dev.yml` - Development config (no secrets)
- ✅ `.env.docker` - Template only (placeholder values)
- ✅ Dockerfiles - Container definitions
- ✅ `.dockerignore` files - Build exclusions

### What's NOT Committed
- ❌ `.env.docker.local` - Contains real credentials
- ❌ `backend/.env` - Backend environment variables
- ❌ Docker volumes - Persistent data

## 🧪 Testing the Setup

### 1. Test Backend Health
```bash
curl http://localhost:5000/api/health
```
Expected: `{"status":"ok","message":"CampusSync API is running"}`

### 2. Test Backend API
```bash
# Get periods
curl http://localhost:5000/api/timetable/periods

# Get rooms (weekday)
curl "http://localhost:5000/api/rooms?date=2026-12-28&time=09:00%20AM"

# Get rooms (weekend - should return 0)
curl "http://localhost:5000/api/rooms?date=2026-12-27&time=09:00%20AM"
```

### 3. Test Frontend
Open browser: http://localhost:8081

### 4. Check Container Health
```bash
docker-compose ps
```
Should show all services as "healthy" or "Up"

## 🐛 Troubleshooting

### Backend Won't Start

**Check logs:**
```bash
docker-compose logs backend
```

**Common issues:**
- MongoDB URI incorrect → Check `.env.docker.local`
- Port 5000 in use → Change port in docker-compose.yml
- Missing environment variables → Verify all required vars set

### Frontend Won't Load

**Check logs:**
```bash
docker-compose logs frontend
```

**Common issues:**
- Port 8081 in use → Change port in docker-compose.yml
- Backend not responding → Check backend health first
- Node modules issue → Rebuild: `docker-compose build --no-cache frontend`

### "Cannot connect to database"

**Solutions:**
1. Verify `MONGODB_URI` in `.env.docker.local`
2. Check MongoDB Atlas network access (allow your IP)
3. Test connection: `docker exec -it campussync-backend node backend/test-connection.js`

### Hot Reload Not Working

**Solutions:**
1. Make sure using dev compose file: `docker-compose -f docker-compose.dev.yml up`
2. Check volumes are mounted: `docker-compose -f docker-compose.dev.yml config`
3. Restart containers: `docker-compose restart`

### Port Already in Use

**Find and kill process:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change ports in docker-compose.yml
ports:
  - "5001:5000"  # Use 5001 instead of 5000
```

## 📊 Monitoring

### View Resource Usage
```bash
docker stats
```

### View Container Details
```bash
docker inspect campussync-backend
docker inspect campussync-frontend
```

### Check Network
```bash
docker network inspect campussync_campussync-network
```

## 🚀 Production Deployment

### Using Docker Compose
```bash
# Production build
docker-compose --env-file .env.docker.local up -d

# Check status
docker-compose ps

# Monitor logs
docker-compose logs -f
```

### Using Individual Containers
```bash
# Build backend
docker build -t campussync-backend ./backend

# Run backend
docker run -d \
  --name campussync-backend \
  -p 5000:5000 \
  --env-file .env.docker.local \
  campussync-backend

# Build frontend
docker build -t campussync-frontend .

# Run frontend
docker run -d \
  --name campussync-frontend \
  -p 8081:8081 \
  campussync-frontend
```

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
name: Build Docker Images

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Backend
        run: docker build -t campussync-backend ./backend
      - name: Build Frontend
        run: docker build -t campussync-frontend .
```

## 📝 Environment Variables Reference

### Backend Variables
```env
NODE_ENV=production|development
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
FRONTEND_URL=http://localhost:8081
```

### Frontend Variables
```env
NODE_ENV=development|production
EXPO_DEVTOOLS_LISTEN_ADDRESS=0.0.0.0
REACT_NATIVE_PACKAGER_HOSTNAME=localhost
```

## 🎯 Best Practices

1. **Use Dev Mode for Development**
   - Hot reload enabled
   - Better debugging
   - Faster iteration

2. **Use Production Mode for Deployment**
   - Optimized builds
   - Better performance
   - Smaller image sizes

3. **Keep Images Small**
   - Use alpine base images
   - Proper .dockerignore files
   - Multi-stage builds (if needed)

4. **Monitor Health**
   - Check health endpoints regularly
   - Monitor container logs
   - Set up alerts for failures

5. **Secure Your Environment**
   - Never commit .env files
   - Use secrets management in production
   - Rotate credentials regularly

## 🆘 Support

### Quick Commands Reference
```bash
# Start everything
docker-compose --env-file .env.docker.local up -d

# Stop everything
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# View logs
docker-compose logs -f

# Access backend shell
docker exec -it campussync-backend sh

# Clean everything
docker-compose down -v
docker system prune -a
```

## ✅ Verification Checklist

Before deploying, verify:
- [ ] `.env.docker.local` created with real values
- [ ] MongoDB URI is correct
- [ ] JWT_SECRET is set (min 32 characters)
- [ ] Docker and Docker Compose installed
- [ ] Ports 5000 and 8081 are available
- [ ] MongoDB Atlas network allows your IP
- [ ] Backend health check passes
- [ ] Frontend loads in browser

---

**Setup Date**: December 27, 2026  
**Docker Version**: 3.8  
**Node Version**: 18 (Alpine)  
**Status**: Production Ready ✅
