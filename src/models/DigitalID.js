const mongoose = require('mongoose');

const digitalIDSchema = new mongoose.Schema({
  touristId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  blockchainHash: {
    type: String,
    required: true,
  },
  qrCode: {
    type: String,
    required: true,
  },
  validFrom: {
    type: Date,
    required: true,
  },
  validUntil: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'EXPIRED', 'REVOKED'],
    default: 'ACTIVE',
  },
  metadata: {
    passportNumber: String,
    nationality: String,
    issueDate: Date,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('DigitalID', digitalIDSchema);