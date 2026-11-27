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
    enum: ['A', 'B', 'C', 'D']
  },
  type: {
    type: String,
    required: true,
    enum: ['Classroom', 'Lab', 'Seminar Hall', 'Conference Room', 'Study Room']
  },
  capacity: {
    type: Number,
    required: true
  },
  floor: {
    type: Number,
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
