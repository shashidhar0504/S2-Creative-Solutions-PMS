// c:\Users\hp\Desktop\S2creation\backend\models\ClientProfile.js
const mongoose = require('mongoose');

const clientProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  company: { type: String },
  phone: { type: String },
  address: { type: String },
  assignedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ClientProfile', clientProfileSchema);
