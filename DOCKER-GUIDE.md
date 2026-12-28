# CampusSync Docker Setup Guide

## 🚀 Quick Start

### 1. Prerequisites
- Docker Desktop installed and running
- MongoDB Atlas account with connection string

### 2. Configure Environment
Edit `.env.docker` with your MongoDB Atlas credentials:
```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/campussync
JWT_SECRET=your-secret-key
REDIS_URL=redis://redis:6379
```

### 3. Start Services
```bash
# Windows
docker-start.bat

# Or manually
docker-compose up -d
```

### 4. Access Services
- 🌐 Frontend: http://localhost:8081
- ⚡ Backend API: http://localhost:5000
- 🏥 Health Check: http://localhost:5000/api/health
- 🔴 Redis: localhost:6379

---

## 📋 Common Commands

### View Logs
```bash
docker-compose logs -f           # All services
docker-compose logs -f backend   # Backend only
docker-compose logs -f frontend  # Frontend only
```

### Stop Services
```bash
docker-compose down       # Stop and remove containers
docker-compose down -v    # Also remove volumes (Redis data)
```

### Restart Services
```bash
docker-compose restart backend   # Restart one service
docker-compose restart           # Restart all
```

### Rebuild After Code Changes
```bash
docker-compose up -d --build
```

---

## 🔧 Troubleshooting

### ❌ Backend Error: "Connect ECONNREFUSED localhost:27017"
**Problem:** Backend is trying to connect to local MongoDB instead of Atlas

**Solution:**
1. Make sure `.env.docker` contains your MongoDB Atlas URI
2. Run `docker-start.bat` (it copies env files automatically)
3. Check backend logs: `docker-compose logs backend`

### ❌ Redis Error: "getaddrinfo EAI_AGAIN redis"
**Problem:** Redis container isn't ready yet

**Solution:**
- Wait 10-15 seconds for Redis to fully start
- Backend will retry automatically
- Check Redis status: `docker-compose ps`

### ❌ Frontend Can't Reach Backend
**Problem:** Network connectivity issues

**Solution:**
1. Check backend is healthy: http://localhost:5000/api/health
2. Verify CORS settings in `backend/server.js`
3. Check ports aren't blocked by firewall

### ❌ Port Already in Use
**Problem:** Port 5000, 6379, or 8081 is already taken

**Solution:**
```bash
# Find what's using the port (Windows)
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F
```

Or change ports in `docker-compose.yml`:
```yaml
ports:
  - "5001:5000"  # Use different port
```

---

## 🏗️ Architecture

```
┌─────────────────────┐
│  Expo Web Frontend  │  Port 8081
│   (React Native)    │
└──────────┬──────────┘
           │ HTTP
           ▼
┌─────────────────────┐
│  Express Backend    │  Port 5000
│   (Node.js API)     │
└──────────┬──────────┘
           │
           ├──────────────┐
           │              │
           ▼              ▼
  ┌─────────────┐  ┌───────────┐
  │  MongoDB    │  │   Redis   │
  │   Atlas     │  │   Cache   │
  │  (Cloud)    │  │  (Docker) │
  └─────────────┘  └───────────┘
```

---

## 📦 What Gets Built

### Backend Service
- Node.js 18 Alpine image
- Production dependencies only
- MongoDB Atlas connection
- Redis cache connection
- Health checks every 30s

### Frontend Service  
- Expo web build
- Development mode
- Hot reload enabled
- Ports: 8081 (web), 19000-19002 (dev tools)

### Redis Service
- Redis 7 Alpine
- Persistent data volume
- Health checks

---

## 🌍 Environment Variables

### Backend (.env.docker)
```env
# Required
MONGODB_URI=mongodb+srv://...     # MongoDB Atlas connection
JWT_SECRET=your-secret-key        # JWT signing key
REDIS_URL=redis://redis:6379      # Redis connection

# Optional
PORT=5000
NODE_ENV=production
FRONTEND_URL=http://localhost:8081
JWT_EXPIRE=7d
```

---

## 📊 Monitoring

### Check Container Status
```bash
docker-compose ps
```

### View Resource Usage
```bash
docker stats
```

### Inspect Containers
```bash
docker-compose exec backend sh   # Access backend shell
docker-compose exec redis redis-cli  # Access Redis CLI
```

---

## 🚨 Important Notes

1. **MongoDB:** This setup uses MongoDB Atlas (cloud), NOT a local MongoDB container
2. **Redis:** Data persists in `redis-data` volume
3. **Development:** Hot reload works for frontend, backend requires rebuild
4. **Production:** This is a development setup - use Vercel/Cloud for production

---

## 🎯 Next Steps

After Docker is running:
1. Test backend: http://localhost:5000/api/health
2. Open frontend: http://localhost:8081
3. Check GitHub Actions workflows are passing
4. Set up Vercel deployment for production

---

## 📚 Additional Resources

- Docker Compose: https://docs.docker.com/compose/
- MongoDB Atlas: https://www.mongodb.com/atlas
- Redis: https://redis.io/documentation
- Expo: https://docs.expo.dev/
