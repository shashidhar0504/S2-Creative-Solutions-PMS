// c:\Users\hp\Desktop\S2creation\backend\models\File.js
const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  cloudinaryUrl: { type: String, required: true },
  publicId: { type: String, required: true },
  fileType: { type: String },
  size: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('File', fileSchema);
