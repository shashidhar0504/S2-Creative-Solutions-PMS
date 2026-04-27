// c:\Users\hp\Desktop\S2creation\backend\models\Message.js
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true }, // e.g., projectId or clientId-adminId
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  attachmentUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
