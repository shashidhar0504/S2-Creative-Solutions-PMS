// c:\Users\hp\Desktop\S2creation\backend\routes\messageRoutes.js
const express = require('express');
const router = express.Router();
const { getMessages, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/:conversationId', getMessages);
router.post('/', sendMessage);

module.exports = router;
