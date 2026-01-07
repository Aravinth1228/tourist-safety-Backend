const mongoose = require('mongoose');

const safetyZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  riskLevel: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH'],
    required: true,
  },
  geometry: {
    type: {
      type: String,
      enum: ['Polygon'],
      default: 'Polygon',
    },
    coordinates: {
      type: [[[Number]]], // Array of arrays of coordinates
      required: true,
    },
  },
  description: String,
  guidelines: String,
  activeIncidents: {
    type: Number,
    default: 0,
  },
  activeTourists: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

safetyZoneSchema.index({ geometry: '2dsphere' });

module.exports = mongoose.model('SafetyZone', safetyZoneSchema);