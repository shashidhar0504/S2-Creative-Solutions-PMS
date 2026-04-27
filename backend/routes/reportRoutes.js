// c:\Users\hp\Desktop\S2creation\backend\routes\reportRoutes.js
const express = require('express');
const router = express.Router();
const { getRevenueReport, getProjectsReport, getActivityReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');

router.use(protect);
router.use(isAdmin);

router.get('/revenue', getRevenueReport);
router.get('/projects', getProjectsReport);
router.get('/activity', getActivityReport);

module.exports = router;
