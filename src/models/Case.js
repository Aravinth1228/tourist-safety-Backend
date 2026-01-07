const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    unique: true,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  touristId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  officerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
    default: 'OPEN',
    index: true,
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM',
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: [Number],
  },
  alertId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alert',
  },
  evidence: [{
    type: {
      type: String,
      enum: ['PHOTO', 'VIDEO', 'DOCUMENT'],
    },
    url: String,
    uploadedAt: Date,
  }],
  timeline: [{
    action: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  blockchainHash: String,
}, {
  timestamps: true,
});

// Auto-generate caseId
caseSchema.pre('save', async function(next) {
  if (!this.caseId) {
    const count = await mongoose.model('Case').countDocuments();
    this.caseId = `CASE-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Case', caseSchema);