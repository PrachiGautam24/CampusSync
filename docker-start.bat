@echo off
echo ========================================
echo CampusSync Docker Startup Script
echo ========================================
echo.

REM Check if .env.docker file exists
if not exist ".env.docker" (
    echo ERROR: .env.docker file not found!
    echo Please create .env.docker with your configuration
    exit /b 1
)

REM Copy .env.docker to .env for docker-compose
copy /Y .env.docker .env >nul
copy /Y .env.docker backend\.env >nul
echo ✓ Environment files configured
echo.

echo Starting CampusSync with Docker Compose...
echo.
echo Services starting:
echo   - Redis Cache (Port 6379)
echo   - Backend API (Port 5000)
echo   - Frontend Web (Port 8081)
echo.

docker-compose up -d

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo CampusSync Started Successfully!
    echo ========================================
    echo.
    echo Backend:  http://localhost:5000
    echo Frontend: http://localhost:8081
    echo Health:   http://localhost:5000/api/health
    echo.
    echo View logs: docker-compose logs -f
    echo Stop:      docker-compose down
    echo ========================================
) else (
    echo.
    echo ERROR: Failed to start CampusSync
    echo Check Docker Desktop is running
)
