const Room = require('../models/Room');
const edupageService = require('../services/edupageService');

/**
 * Sync timetable from EduPage to database
 * @route POST /api/timetable/sync
 * @access Private (Admin/Teacher only)
 */
exports.syncTimetable = async (req, res) => {
  try {
    console.log('🔄 Starting timetable sync from EduPage for ALL classes...');

    // Fetch data from EduPage for ALL classes (AIML, CSTI, CSE, etc.)
    const edupageData = await edupageService.fetchAllClassesTimetable();
    
    // Transform to app format
    const rooms = edupageService.transformToAppFormat(edupageData);

    // Update database
    let updatedCount = 0;
    let createdCount = 0;

    for (const roomData of rooms) {
      const existingRoom = await Room.findOne({ roomNumber: roomData.roomNumber });

      if (existingRoom) {
        // Update existing room with new schedule
        existingRoom.upcomingClasses = roomData.upcomingClasses;
        existingRoom.isAvailable = roomData.isAvailable;
        existingRoom.lastSynced = new Date();
        await existingRoom.save();
        updatedCount++;
      } else {
        // Create new room
        await Room.create({
          ...roomData,
          floor: roomData.floor || extractFloor(roomData.roomNumber),
          amenities: ['Projector', 'Whiteboard'],
          lastSynced: new Date()
        });
        createdCount++;
      }
    }

    console.log(`✅ Sync complete: ${updatedCount} updated, ${createdCount} created`);

    res.json({
      success: true,
      message: 'Timetable synced successfully for all classes',
      stats: {
        updated: updatedCount,
        created: createdCount,
        total: rooms.length,
        syncedAt: new Date()
      }
    });

  } catch (error) {
    console.error('❌ Timetable sync error:', error);
    res.status(500).json({
      success: false,
      message: 'Error syncing timetable',
      error: error.message
    });
  }
};

/**
 * Get today's timetable for specific class/student
 * @route GET /api/timetable/my-classes
 * @access Private
 */
exports.getMyClasses = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await require('../models/User').findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's class (e.g., "FSD 5" or "FSD 5A")
    const userClass = user.department || user.year || 'FSD 5';
    
    const today = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[today.getDay()];

    // Get all rooms with their schedules
    const rooms = await Room.find({
      'upcomingClasses.0': { $exists: true }
    }).select('roomNumber block upcomingClasses');

    // Filter classes that match user's class
    const myClasses = [];
    rooms.forEach(room => {
      room.upcomingClasses.forEach(cls => {
        // Check if this class is for the user's class
        // Match "FSD 5" or "FSD 5A" etc.
        if (cls.className && cls.className.includes(userClass)) {
          myClasses.push({
            subject: cls.subject,
            teacher: cls.teacher,
            time: cls.time,
            room: room.roomNumber,
            block: room.block,
            className: cls.className
          });
        }
      });
    });

    // Sort by time
    myClasses.sort((a, b) => {
      const timeA = a.time.split(' - ')[0];
      const timeB = b.time.split(' - ')[0];
      return timeA.localeCompare(timeB);
    });

    res.json({
      success: true,
      day: dayName,
      date: today.toISOString().split('T')[0],
      userClass: userClass,
      classes: myClasses,
      count: myClasses.length
    });

  } catch (error) {
    console.error('Get my classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your classes',
      error: error.message
    });
  }
};

/**
 * Get today's timetable
 * @route GET /api/timetable/today
 * @access Public
 */
exports.getTodayTimetable = async (req, res) => {
  try {
    const today = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[today.getDay()];

    // Get all rooms with today's classes
    const rooms = await Room.find({
      'upcomingClasses.0': { $exists: true }
    }).select('roomNumber block type upcomingClasses');

    // Build schedule by time slots
    const schedule = {};
    
    rooms.forEach(room => {
      room.upcomingClasses.forEach(cls => {
        const timeSlot = cls.time;
        if (!schedule[timeSlot]) {
          schedule[timeSlot] = [];
        }
        schedule[timeSlot].push({
          room: room.roomNumber,
          block: room.block,
          subject: cls.subject,
          teacher: cls.teacher
        });
      });
    });

    res.json({
      success: true,
      day: dayName,
      date: today.toISOString().split('T')[0],
      schedule,
      totalRooms: rooms.length
    });

  } catch (error) {
    console.error('Get today timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching today\'s timetable',
      error: error.message
    });
  }
};

/**
 * Get timetable for specific room
 * @route GET /api/timetable/room/:roomNumber
 * @access Public
 */
exports.getRoomTimetable = async (req, res) => {
  try {
    const { roomNumber } = req.params;

    const room = await Room.findOne({ roomNumber });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      room: {
        roomNumber: room.roomNumber,
        block: room.block,
        type: room.type,
        capacity: room.capacity,
        isAvailable: room.isAvailable,
        upcomingClasses: room.upcomingClasses,
        nextAvailableSlot: edupageService.getNextAvailableSlot(room),
        lastSynced: room.lastSynced
      }
    });

  } catch (error) {
    console.error('Get room timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching room timetable',
      error: error.message
    });
  }
};

/**
 * Get available rooms right now
 * @route GET /api/timetable/available-now
 * @access Public
 */
exports.getAvailableRoomsNow = async (req, res) => {
  try {
    const rooms = await Room.find({});
    const availableRooms = edupageService.getAvailableRooms(rooms);

    res.json({
      success: true,
      count: availableRooms.length,
      rooms: availableRooms.map(room => ({
        roomNumber: room.roomNumber,
        block: room.block,
        type: room.type,
        capacity: room.capacity,
        nextAvailableSlot: edupageService.getNextAvailableSlot(room)
      })),
      checkedAt: new Date()
    });

  } catch (error) {
    console.error('Get available rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available rooms',
      error: error.message
    });
  }
};

/**
 * Get sync status
 * @route GET /api/timetable/sync-status
 * @access Public
 */
exports.getSyncStatus = async (req, res) => {
  try {
    const latestSync = await Room.findOne({
      lastSynced: { $exists: true }
    }).sort({ lastSynced: -1 }).select('lastSynced');

    const totalRooms = await Room.countDocuments();
    const roomsWithSchedule = await Room.countDocuments({
      'upcomingClasses.0': { $exists: true }
    });

    res.json({
      success: true,
      lastSyncedAt: latestSync?.lastSynced,
      totalRooms,
      roomsWithSchedule,
      status: latestSync ? 'synced' : 'not_synced'
    });

  } catch (error) {
    console.error('Get sync status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sync status',
      error: error.message
    });
  }
};

/**
 * Helper: Extract floor from room number
 */
function extractFloor(roomNumber) {
  const match = roomNumber.match(/[A-Z]-(\d)(\d{2})/);
  return match ? parseInt(match[1]) : 1;
}

module.exports = exports;
