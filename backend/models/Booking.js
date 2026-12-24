const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  date: {
    type: String,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  purpose: {
    type: String,
    required: true,
    enum: [
      'Study / Group Work',
      'Project Discussion',
      'Meeting',
      'Workshop',
      'Presentation',
      'Other'
    ]
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
    default: 'Confirmed'
  },
  notes: {
    type: String
  },
  attendees: {
    type: Number,
    default: 1
  },
  isUpcoming: {
    type: Boolean,
    default: true
  },
  cancelledAt: Date,
  cancelReason: String
}, {
  timestamps: true
});

// Indexes for better query performance
bookingSchema.index({ user: 1, date: 1 });
bookingSchema.index({ room: 1, date: 1, timeSlot: 1 });
bookingSchema.index({ status: 1, isUpcoming: 1 });

// Check if booking slot is available
bookingSchema.statics.isSlotAvailable = async function(roomId, date, timeSlot) {
  // If timeSlot is provided (old format), use it
  if (timeSlot && !timeSlot.includes('–')) {
    const existingBooking = await this.findOne({
      room: roomId,
      date: date,
      timeSlot: timeSlot,
      status: { $in: ['Pending', 'Confirmed'] }
    });
    return !existingBooking;
  }

  // Parse time range (e.g., "10:00 AM – 12:00 PM")
  const timeParts = timeSlot.split('–').map(t => t.trim());
  if (timeParts.length !== 2) return true;

  const [reqStart, reqEnd] = timeParts.map(parseTimeToMinutes);

  // Find all bookings for this room on this date
  const bookings = await this.find({
    room: roomId,
    date: date,
    status: { $in: ['Pending', 'Confirmed'] }
  });

  // Check for time conflicts
  for (const booking of bookings) {
    const bookingStart = parseTime24ToMinutes(booking.startTime);
    const bookingEnd = parseTime24ToMinutes(booking.endTime);

    // Check for overlap
    if (!(reqEnd <= bookingStart || reqStart >= bookingEnd)) {
      return false; // Conflict found
    }
  }

  return true; // No conflicts
};

// Helper: Parse time in "10:00 AM" format to minutes
function parseTimeToMinutes(timeStr) {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;

  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

// Helper: Parse 24-hour format "14:00" to minutes
function parseTime24ToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

module.exports = mongoose.model('Booking', bookingSchema);
