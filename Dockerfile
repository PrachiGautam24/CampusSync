# Frontend Dockerfile for CampusSync (Expo Web)
FROM node:18-alpine

# Install dependencies for Expo
RUN apk add --no-cache git

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application code
COPY . .

# Expose Expo web port
EXPOSE 8081

# Expose Metro bundler port
EXPOSE 19000
EXPOSE 19001
EXPOSE 19002

# Start Expo web
CMD ["npx", "expo", "start", "--web", "--port", "8081"]
