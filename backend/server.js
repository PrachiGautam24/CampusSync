const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const { connectRedis } = require('./config/redis');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');
const activityRoutes = require('./routes/activities');
const taskRoutes = require('./routes/tasks');
const notificationRoutes = require('./routes/notifications');
const lostFoundRoutes = require('./routes/lostFound');
const timetableRoutes = require('./routes/timetable');

// Initialize express app
const app = express();

// Middleware - Allow multiple origins
const allowedOrigins = [
  'http://localhost:8081',
  'http://localhost:19006',
  'https://campussync-sage.vercel.app',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/timetable', timetableRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'CampusSync API is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to CampusSync API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      rooms: '/api/rooms',
      bookings: '/api/bookings',
      activities: '/api/activities',
      tasks: '/api/tasks',
      notifications: '/api/notifications',
      lostFound: '/api/lost-found'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Database connection
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campussync';

// Only connect to MongoDB if not in test mode
if (process.env.NODE_ENV !== 'test') {
  // Connect to Redis
  connectRedis().catch(err => {
    console.error('⚠️ Redis connection failed, continuing without cache:', err.message);
  });

  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('✅ Connected to MongoDB');
      app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📱 API URL: http://localhost:${PORT}`);
        console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
        
        // Setup automatic timetable sync at 6 AM every day
        setupTimetableSync();
      });
    })
    .catch((err) => {
      console.error('❌ MongoDB connection error:', err);
      process.exit(1);
    });
} else {
  // In test mode, just log that we're skipping connection
  console.log('🧪 Test mode: Skipping MongoDB connection');
}

// Export app for testing
module.exports = app;

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');
  mongoose.connection.close();
  process.exit(0);
});

// Automatic timetable sync function
function setupTimetableSync() {
  const edupageService = require('./services/edupageService');
  const Room = require('./models/Room');

  console.log('⏰ Timetable auto-sync scheduled for 6:00 AM daily');

  // Sync every day at 6:00 AM
  cron.schedule('0 6 * * *', async () => {
    try {
      console.log('🔄 [CRON] Starting automatic timetable sync...');
      
      const tables = await edupageService.fetchTimetableData();
      const rooms = await edupageService.transformToAppFormat(tables);

      let updatedCount = 0;
      for (const roomData of rooms) {
        const existingRoom = await Room.findOne({ roomNumber: roomData.roomNumber });
        if (existingRoom) {
          existingRoom.upcomingClasses = roomData.upcomingClasses;
          existingRoom.isAvailable = roomData.isAvailable;
          existingRoom.lastSynced = new Date();
          await existingRoom.save();
          updatedCount++;
        }
      }

      console.log(`✅ [CRON] Timetable synced: ${updatedCount} rooms updated`);
    } catch (error) {
      console.error('❌ [CRON] Timetable sync failed:', error.message);
    }
  });

  // Also sync on server startup
  setTimeout(async () => {
    try {
      console.log('🔄 Performing initial timetable sync...');
      const tables = await edupageService.fetchTimetableData();
      const rooms = await edupageService.transformToAppFormat(tables);
      console.log(`✅ Initial sync complete: ${rooms.length} rooms processed`);
    } catch (error) {
      console.log('⚠️ Initial sync skipped:', error.message);
    }
  }, 5000); // Wait 5 seconds after server start
}



// Export app for Vercel serverless
module.exports = app;
