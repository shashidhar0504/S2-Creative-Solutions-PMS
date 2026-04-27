// c:\Users\hp\Desktop\S2creation\backend\routes\authRoutes.js
const express = require('express');
const router = express.Router();
const { login, logout, refreshToken, seedAdmins } = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/seed', seedAdmins); // Should be deleted after initial run

module.exports = router;
