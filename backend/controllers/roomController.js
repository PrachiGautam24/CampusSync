const Room = require('../models/Room');
const Booking = require('../models/Booking');

// @desc    Get all rooms with filters
// @route   GET /api/rooms
// @access  Public
exports.getRooms = async (req, res) => {
  try {
    const { block, type, date, time } = req.query;
    
    console.log('getRooms called with:', { block, type, date, time });
    
    // Check if requested date is a weekend (Saturday or Sunday)
    if (date) {
      const requestedDate = new Date(date);
      const dayOfWeek = requestedDate.getDay(); // 0 = Sunday, 6 = Saturday
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        const dayName = dayOfWeek === 0 ? 'Sunday' : 'Saturday';
        console.log(`⚠️ Weekend request detected: ${dayName} - Returning no rooms (holiday)`);
        
        return res.json({
          success: true,
          count: 0,
          rooms: [],
          message: `No rooms available on ${dayName}. Campus is closed on weekends.`
        });
      }
    }
    
    let query = {};
    
    // Filter by block - convert single letter to "Block X" format
    if (block && block !== 'All') {
      // If block is single letter (e.g., "E"), convert to "Block E"
      const blockValue = block.length === 1 ? `Block ${block}` : block;
      query.block = blockValue;
      console.log('Block filter applied:', query.block);
    }
    
    // Filter by type
    if (type && type !== 'All') {
      query.type = type;
      console.log('Type filter applied:', query.type);
    }

    const rooms = await Room.find(query).sort({ block: 1, roomNumber: 1 });
    console.log(`Found ${rooms.length} rooms matching query`);

    // If time provided, filter by timetable availability AND bookings
    if (time && date) {
      const availableRooms = [];
      
      // Optimize: Fetch all bookings for this date/time in one query
      const bookingsForSlot = await Booking.find({
        date,
        timeSlot: time,
        status: { $in: ['Pending', 'Confirmed'] }
      }).select('room');
      
      // Create a Set of booked room IDs for fast lookup
      const bookedRoomIds = new Set(
        bookingsForSlot.map(booking => booking.room.toString())
      );
      
      for (const room of rooms) {
        // Check if room is booked
        const isBooked = bookedRoomIds.has(room._id.toString());
        if (isBooked) continue;
        
        // Check timetable availability
        const isTimetableFree = isRoomAvailableAtTime(room, time);
        
        // Room is available if both timetable and bookings are free
        if (isTimetableFree) {
          availableRooms.push(room);
        }
      }
      
      console.log(`${availableRooms.length} rooms available after filtering by time and bookings`);
      
      return res.json({
        success: true,
        count: availableRooms.length,
        rooms: availableRooms
      });
    } else if (time) {
      // Only time provided, check timetable only
      const availableRooms = rooms.filter(room => {
        return isRoomAvailableAtTime(room, time);
      });
      
      console.log(`${availableRooms.length} rooms available after filtering by time only`);
      
      return res.json({
        success: true,
        count: availableRooms.length,
        rooms: availableRooms
      });
    }

    res.json({
      success: true,
      count: rooms.length,
      rooms
    });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching rooms',
      error: error.message
    });
  }
};

/**
 * Helper: Check if room is available at specific time
 * Based on upcomingClasses from timetable
 */
function isRoomAvailableAtTime(room, requestedTime) {
  if (!room.upcomingClasses || room.upcomingClasses.length === 0) {
    return true; // No classes scheduled, room is available
  }

  // Parse requested time (e.g., "10:00 AM – 12:00 PM")
  const timeParts = requestedTime.split('–').map(t => t.trim());
  if (timeParts.length !== 2) return true;

  const [reqStart, reqEnd] = timeParts.map(parseTime);

  // Check if any class conflicts with requested time
  for (const cls of room.upcomingClasses) {
    if (!cls.startTime || !cls.endTime) continue;

    const classStart = parseTime24(cls.startTime);
    const classEnd = parseTime24(cls.endTime);

    // Check for overlap
    if (!(reqEnd <= classStart || reqStart >= classEnd)) {
      return false; // Conflict found
    }
  }

  return true; // No conflicts
}

/**
 * Parse time in "10:00 AM" format to minutes
 */
function parseTime(timeStr) {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;

  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Parse time in 24-hour format "14:00" to minutes
 */
function parseTime24(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching room',
      error: error.message
    });
  }
};

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private (Admin/Teacher)
exports.createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      room
    });
  } catch (error) {
    console.error('Create room error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Room with this number already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating room',
      error: error.message
    });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Admin/Teacher)
exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      message: 'Room updated successfully',
      room
    });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating room',
      error: error.message
    });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (Admin)
exports.deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if room has active bookings
    const activeBookings = await Booking.countDocuments({
      room: room._id,
      status: { $in: ['Pending', 'Confirmed'] }
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete room with active bookings'
      });
    }

    await room.deleteOne();

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting room',
      error: error.message
    });
  }
};

// @desc    Check room availability
// @route   GET /api/rooms/:id/availability
// @access  Public
exports.checkAvailability = async (req, res) => {
  try {
    const { date, time } = req.query;
    const roomId = req.params.id;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    const isAvailable = await Booking.isSlotAvailable(roomId, date, time);

    res.json({
      success: true,
      available: isAvailable,
      room: {
        id: room._id,
        roomNumber: room.roomNumber,
        block: room.block,
        type: room.type
      }
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking availability',
      error: error.message
    });
  }
};
