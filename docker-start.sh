#!/bin/bash

# CampusSync Docker Quick Start Script
# This script helps you set up and run the application with Docker

set -e

echo "🐋 CampusSync Docker Setup"
echo "=========================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed!"
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "✅ Docker is installed"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed!"
    echo "Please install Docker Compose from: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker Compose is installed"
echo ""

# Check if .env.docker.local exists
if [ ! -f .env.docker.local ]; then
    echo "⚠️  .env.docker.local not found!"
    echo ""
    echo "Creating .env.docker.local from template..."
    cp .env.docker .env.docker.local
    echo "✅ .env.docker.local created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env.docker.local with your actual credentials:"
    echo "   - MONGODB_URI"
    echo "   - JWT_SECRET"
    echo ""
    read -p "Press Enter after you've updated .env.docker.local..."
fi

echo "✅ Environment file exists"
echo ""

# Ask user which mode
echo "Choose mode:"
echo "1) Production (optimized, no hot reload)"
echo "2) Development (hot reload enabled)"
read -p "Enter choice [1-2]: " choice

case $choice in
    1)
        echo ""
        echo "🚀 Starting in PRODUCTION mode..."
        docker-compose --env-file .env.docker.local up -d
        ;;
    2)
        echo ""
        echo "🔧 Starting in DEVELOPMENT mode..."
        docker-compose -f docker-compose.dev.yml --env-file .env.docker.local up -d
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "⏳ Waiting for services to start..."
sleep 5

# Check if containers are running
if docker-compose ps | grep -q "Up"; then
    echo ""
    echo "✅ CampusSync is running!"
    echo ""
    echo "📱 Access the application:"
    echo "   Frontend: http://localhost:8081"
    echo "   Backend:  http://localhost:5000"
    echo "   Health:   http://localhost:5000/api/health"
    echo ""
    echo "📊 Useful commands:"
    echo "   View logs:    docker-compose logs -f"
    echo "   Stop:         docker-compose down"
    echo "   Restart:      docker-compose restart"
    echo ""
else
    echo ""
    echo "⚠️  Services may still be starting. Check logs:"
    echo "   docker-compose logs -f"
fi
