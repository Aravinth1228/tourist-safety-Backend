const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['PANIC', 'GEO_FENCE', 'INACTIVITY', 'ANOMALY'],
    required: true,
  },
  touristId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'],
    default: 'ACTIVE',
    index: true,
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM',
  },
  assignedOfficer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  description: {
    type: String,
    default: '',
  },
  metadata: {
    batteryLevel: Number,
    networkStatus: String,
    deviceInfo: mongoose.Schema.Types.Mixed,
  },
  acknowledgedAt: Date,
  resolvedAt: Date,
}, {
  timestamps: true,
});

alertSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('Alert', alertSchema);