@echo off
REM CampusSync Docker Quick Start Script for Windows
REM This script helps you set up and run the application with Docker

echo.
echo 🐋 CampusSync Docker Setup
echo ==========================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed!
    echo Please install Docker Desktop from: https://docs.docker.com/desktop/install/windows-install/
    pause
    exit /b 1
)

echo ✅ Docker is installed

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed!
    echo Please install Docker Compose from: https://docs.docker.com/compose/install/
    pause
    exit /b 1
)

echo ✅ Docker Compose is installed
echo.

REM Check if .env.docker.local exists
if not exist .env.docker.local (
    echo ⚠️  .env.docker.local not found!
    echo.
    echo Creating .env.docker.local from template...
    copy .env.docker .env.docker.local >nul
    echo ✅ .env.docker.local created
    echo.
    echo ⚠️  IMPORTANT: Edit .env.docker.local with your actual credentials:
    echo    - MONGODB_URI
    echo    - JWT_SECRET
    echo.
    pause
)

echo ✅ Environment file exists
echo.

REM Ask user which mode
echo Choose mode:
echo 1) Production (optimized, no hot reload)
echo 2) Development (hot reload enabled)
set /p choice="Enter choice [1-2]: "

if "%choice%"=="1" (
    echo.
    echo 🚀 Starting in PRODUCTION mode...
    docker-compose --env-file .env.docker.local up -d
) else if "%choice%"=="2" (
    echo.
    echo 🔧 Starting in DEVELOPMENT mode...
    docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up -d
) else (
    echo ❌ Invalid choice
    pause
    exit /b 1
)

echo.
echo ⏳ Waiting for services to start...
timeout /t 5 /nobreak >nul

echo.
echo ✅ CampusSync is running!
echo.
echo 📱 Access the application:
echo    Frontend: http://localhost:8081
echo    Backend:  http://localhost:5000
echo    Health:   http://localhost:5000/api/health
echo.
echo 📊 Useful commands:
echo    View logs:    docker-compose logs -f
echo    Stop:         docker-compose down
echo    Restart:      docker-compose restart
echo.
pause
