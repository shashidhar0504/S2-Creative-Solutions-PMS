// c:\Users\hp\Desktop\S2creation\backend\controllers\messageController.js
const Message = require('../models/Message');

exports.getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const messages = await Message.find({ conversationId })
      .populate('senderId', 'name avatar role')
      .sort('createdAt');

    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    next(error);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { conversationId, receiverId, content, attachmentUrl } = req.body;

    const message = await Message.create({
      conversationId,
      senderId: req.user._id,
      receiverId,
      content,
      attachmentUrl
    });

    const populatedMessage = await Message.findById(message._id).populate('senderId', 'name avatar role');

    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    next(error);
  }
};
