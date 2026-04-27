// c:\Users\hp\Desktop\S2creation\backend\models\ActivityLog.js
const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  targetModel: { type: String }, // e.g., 'Project', 'Invoice'
  targetId: { type: mongoose.Schema.Types.ObjectId },
  details: { type: String },
  ipAddress: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
