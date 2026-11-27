const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['lost', 'found']
  },
  itemName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Books', 'Clothing', 'ID Cards', 'Accessories', 'Other']
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  color: {
    type: String
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['active', 'matched', 'resolved', 'cancelled'],
    default: 'active'
  },
  matchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LostItem'
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  claimedAt: {
    type: Date
  },
  resolvedAt: {
    type: Date
  },
  contactPhone: {
    type: String
  },
  contactEmail: {
    type: String
  },
  reward: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes
lostItemSchema.index({ type: 1, status: 1, category: 1 });
lostItemSchema.index({ reportedBy: 1, createdAt: -1 });
lostItemSchema.index({ itemName: 'text', description: 'text' });

module.exports = mongoose.model('LostItem', lostItemSchema);
