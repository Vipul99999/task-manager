const mongoose = require('mongoose');

const inviteSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  email: { type: String, required: true, lowercase: true, index: true },
  role: { type: String, enum: ['ProjectManager', 'Member', 'Viewer'], default: 'Member' },
  token: { type: String, required: true, unique: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Expired'], default: 'Pending' },
  expiresAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('ProjectInvite', inviteSchema);
