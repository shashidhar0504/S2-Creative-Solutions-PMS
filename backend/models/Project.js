// c:\Users\hp\Desktop\S2creation\backend\models\Project.js
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['planning', 'active', 'on-hold', 'completed'], default: 'planning' },
  startDate: { type: Date },
  deadline: { type: Date },
  budget: { type: Number },
  tags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
