# Docker Quick Start - CampusSync

## 🚀 Fastest Way to Run

### Windows Users:
```bash
# Double-click or run:
docker-start.bat
```

### Linux/Mac Users:
```bash
# Make executable (first time only)
chmod +x docker-start.sh

# Run
./docker-start.sh
```

## 📋 Prerequisites

1. **Install Docker Desktop**
   - Windows/Mac: [Docker Desktop](https://www.docker.com/products/docker-desktop/)
   - Linux: [Docker Engine](https://docs.docker.com/engine/install/)

2. **Verify Installation**
   ```bash
   docker --version
   docker-compose --version
   ```

## ⚡ Quick Commands

### First Time Setup
```bash
# 1. Copy environment template
cp .env.docker .env.docker.local

# 2. Edit with your MongoDB URI and secrets
nano .env.docker.local

# 3. Start everything
docker-compose --env-file .env.docker.local up -d
```

### Daily Use
```bash
# Start
docker-compose --env-file .env.docker.local up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f

# Restart
docker-compose restart
```

### Development with Hot Reload
```bash
docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up -d
```

## 🌐 Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8081 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/api/health |
| Periods API | http://localhost:5000/api/timetable/periods |

## 🔧 Common Tasks

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Rebuild After Changes
```bash
# Rebuild and restart
docker-compose up -d --build

# Force complete rebuild
docker-compose build --no-cache
docker-compose up -d
```

### Access Container Shell
```bash
# Backend
docker exec -it campussync-backend sh

# Frontend
docker exec -it campussync-frontend sh
```

### Clean Everything
```bash
# Stop and remove containers
docker-compose down

# Remove everything including volumes
docker-compose down -v

# Clean all Docker data (use carefully!)
docker system prune -a
```

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Common fix: Rebuild
docker-compose build --no-cache backend
docker-compose up -d
```

### Frontend Won't Load
```bash
# Check logs
docker-compose logs frontend

# Common fix: Clear and rebuild
docker-compose down
docker-compose build --no-cache frontend
docker-compose up -d
```

### Port Already in Use
```bash
# Windows: Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac: Find and kill process
lsof -ti:5000 | xargs kill -9
```

### MongoDB Connection Failed
1. Check `.env.docker.local` has correct `MONGODB_URI`
2. Verify MongoDB Atlas network access allows your IP
3. Test connection: `docker exec -it campussync-backend node test-connection.js`

## 📦 What's Running?

```bash
# View container status
docker-compose ps

# View resource usage
docker stats

# View networks
docker network ls
```

## 🔄 Update from Git

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build
docker-compose --env-file .env.docker.local up -d
```

## ⚙️ Configuration Files

| File | Purpose | Commit to Git? |
|------|---------|----------------|
| `docker-compose.yml` | Production setup | ✅ Yes |
| `docker-compose.dev.yml` | Development setup | ✅ Yes |
| `.env.docker` | Template | ✅ Yes |
| `.env.docker.local` | Your credentials | ❌ No (git-ignored) |
| `Dockerfile` | Frontend image | ✅ Yes |
| `backend/Dockerfile` | Backend image | ✅ Yes |

## 🎯 Modes

### Production Mode (Default)
- Optimized builds
- No hot reload
- Better performance
- Use for: Deployment, testing

```bash
docker-compose --env-file .env.docker.local up -d
```

### Development Mode
- Hot reload enabled
- Source code mounted
- Faster iteration
- Use for: Local development

```bash
docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up -d
```

## ✅ Health Checks

### Quick Test
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status":"ok","message":"CampusSync API is running"}
```

### Full Test Suite
```bash
# Test periods endpoint
curl http://localhost:5000/api/timetable/periods

# Test weekend blocking
curl "http://localhost:5000/api/rooms?date=2026-12-27&time=09:00%20AM"

# Test room search
curl "http://localhost:5000/api/rooms?date=2026-12-28&time=09:00%20AM"
```

## 🆘 Get Help

### View Detailed Documentation
```bash
# Full Docker setup guide
cat DOCKER_SETUP.md

# Or open in browser
start DOCKER_SETUP.md  # Windows
open DOCKER_SETUP.md   # Mac
xdg-open DOCKER_SETUP.md  # Linux
```

### Check Container Logs
```bash
# Last 50 lines
docker-compose logs --tail=50

# Follow live logs
docker-compose logs -f

# Specific service logs
docker-compose logs -f backend
```

### Restart Everything
```bash
# Quick restart
docker-compose restart

# Full restart with rebuild
docker-compose down
docker-compose build
docker-compose --env-file .env.docker.local up -d
```

## 🎉 Success Checklist

After starting Docker containers, verify:
- [ ] `docker-compose ps` shows services running
- [ ] http://localhost:5000/api/health returns OK
- [ ] http://localhost:8081 loads frontend
- [ ] Backend logs show "Connected to MongoDB"
- [ ] Frontend logs show "Webpack compiled successfully"

---

**Need Help?** See full documentation in `DOCKER_SETUP.md`
