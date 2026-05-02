const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deviceName: { type: String, default: 'Unknown device' },
  refreshTokenHash: { type: String, required: true },
  ip: String,
  userAgent: String,
  revokedAt: Date,
  expiresAt: { type: Date, required: true, index: true },
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
