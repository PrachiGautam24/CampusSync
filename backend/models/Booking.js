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
  const existingBooking = await this.findOne({
    room: roomId,
    date: date,
    timeSlot: timeSlot,
    status: { $in: ['Pending', 'Confirmed'] }
  });
  return !existingBooking;
};

module.exports = mongoose.model('Booking', bookingSchema);
