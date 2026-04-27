// c:\Users\hp\Desktop\S2creation\backend\models\Module.js
const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String },
  order: { type: Number, default: 0 },
  status: { type: String, default: 'pending' },
  progressPercent: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Module', moduleSchema);
