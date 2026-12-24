const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Notification = require('../models/Notification');

// @desc    Get user's bookings
// @route   GET /api/bookings
// @access  Private
exports.getUserBookings = async (req, res) => {
  try {
    const { status, isUpcoming } = req.query;
    
    let query = { user: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (isUpcoming !== undefined) {
      query.isUpcoming = isUpcoming === 'true';
    }

    const bookings = await Booking.find(query)
      .populate('room', 'roomNumber block type capacity')
      .sort({ date: -1, startTime: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('room', 'roomNumber block type capacity amenities image')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message
    });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { room, date, timeSlot, startTime, endTime, purpose, notes, attendees } = req.body;

    // Check if room exists
    const roomData = await Room.findById(room);
    if (!roomData) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Build time slot string for display if not provided
    const displayTimeSlot = timeSlot || `${startTime} – ${endTime}`;

    // Check if slot is available (checks for time conflicts)
    const isAvailable = await Booking.isSlotAvailable(room, date, displayTimeSlot);
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked. Please choose a different time.'
      });
    }

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      room,
      date,
      timeSlot: displayTimeSlot,
      startTime,
      endTime,
      purpose,
      notes,
      attendees: attendees || 1,
      status: 'Confirmed',
      isUpcoming: true
    });

    // Populate room details
    await booking.populate('room', 'roomNumber block type');

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed',
      message: `Your booking for Room ${roomData.roomNumber} (${roomData.block}) on ${date} from ${startTime} to ${endTime} has been confirmed.`,
      icon: 'check-circle',
      iconColor: '#10B981',
      iconBgColor: '#D1FAE5',
      relatedId: booking._id,
      relatedModel: 'Booking'
    });

    res.status(201).json({
      success: true,
      message: `Room ${roomData.roomNumber} has been booked successfully. The room is now unavailable for other users during this time.`,
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
};

// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private
exports.updateBooking = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    // Update booking
    booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('room', 'roomNumber block type');

    res.json({
      success: true,
      message: 'Booking updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking',
      error: error.message
    });
  }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('room', 'roomNumber');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    booking.status = 'Cancelled';
    booking.cancelledAt = Date.now();
    await booking.save();

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking for Room ${booking.room.roomNumber} has been cancelled.`,
      icon: 'x-circle',
      iconColor: '#EF4444',
      iconBgColor: '#FEE2E2',
      relatedId: booking._id,
      relatedModel: 'Booking'
    });

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
};

// @desc    Get upcoming bookings
// @route   GET /api/bookings/upcoming/all
// @access  Private
exports.getUpcomingBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
      isUpcoming: true,
      status: { $in: ['Pending', 'Confirmed'] }
    })
      .populate('room', 'roomNumber block type')
      .sort({ date: 1, startTime: 1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error('Get upcoming bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming bookings',
      error: error.message
    });
  }
};

// @desc    Get past bookings
// @route   GET /api/bookings/past/all
// @access  Private
exports.getPastBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
      $or: [
        { isUpcoming: false },
        { status: 'Completed' }
      ]
    })
      .populate('room', 'roomNumber block type')
      .sort({ date: -1, startTime: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error('Get past bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching past bookings',
      error: error.message
    });
  }
};
