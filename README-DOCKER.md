# CampusSync - Docker Setup

## Quick Start

### Windows
```bash
docker-start.bat
```

### Linux/Mac
```bash
chmod +x docker-start.sh
./docker-start.sh
```

## Services

- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:8081
- **Redis**: localhost:6379

## Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Restart
docker-compose restart

# View running containers
docker-compose ps
```

## Environment Variables

Required in `.env.docker`:
- MONGODB_URI
- JWT_SECRET
- REDIS_URL

## CI/CD Pipelines

### Workflows Created:
1. `.github/workflows/test.yml` - Run tests on push
2. `.github/workflows/docker-build.yml` - Build Docker images
3. `.github/workflows/deploy-vercel.yml` - Deploy to Vercel

### GitHub Secrets Required:
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

## Testing

```bash
cd backend
npm test
```
