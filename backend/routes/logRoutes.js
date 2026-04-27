// c:\Users\hp\Desktop\S2creation\backend\routes\logRoutes.js
const express = require('express');
const router = express.Router();
const { getLogs } = require('../controllers/logController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');

router.use(protect);
router.use(isAdmin);

router.get('/', getLogs);

module.exports = router;
