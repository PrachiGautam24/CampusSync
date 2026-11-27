const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Workshop', 'Hackathon', 'Club', 'Seminar', 'Conference', 'Sports', 'Cultural']
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  organizer: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'
  },
  capacity: {
    type: Number
  },
  registeredUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  tags: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  registrationDeadline: {
    type: Date
  },
  contactEmail: {
    type: String
  },
  contactPhone: {
    type: String
  }
}, {
  timestamps: true
});

// Index for search and filtering
activitySchema.index({ category: 1, status: 1 });
activitySchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Activity', activitySchema);
