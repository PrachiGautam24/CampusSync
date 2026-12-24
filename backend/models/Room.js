const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true
  },
  block: {
    type: String,
    required: true,
    enum: ['Block A', 'Block B', 'Block C', 'Block D', 'Block E', 'Block F', 'Block G', 'Block H', 'Block I', 'Block J', 'Block K', 'Block L', 'Block M', 'Block N', 'Block O', 'Block P', 'Block Q', 'Lab Building', 'Unknown']
  },
  type: {
    type: String,
    required: true,
    enum: ['Classroom', 'Lab', 'Seminar Hall', 'Conference Room', 'Study Room', 'Lecture Hall']
  },
  capacity: {
    type: Number,
    required: true
  },
  floor: {
    type: String,  // Changed from Number to String to support "Top Floor", "First Floor", etc.
    required: true
  },
  amenities: [{
    type: String
  }],
  features: [{
    type: String
  }],
  isAvailable: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'
  },
  description: {
    type: String
  },
  equipment: [{
    type: String
  }],
  upcomingClasses: [{
    subject: String,
    time: String,
    teacher: String,
    startTime: String,
    endTime: String,
    day: String
  }],
  maintenanceSchedule: [{
    date: Date,
    description: String
  }],
  lastSynced: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
roomSchema.index({ block: 1, type: 1, isAvailable: 1 });

module.exports = mongoose.model('Room', roomSchema);
