// c:\Users\hp\Desktop\S2creation\backend\routes\fileRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadFile, getFiles, deleteFile } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.use(protect);

router.post('/upload', upload.single('file'), logActivity('upload_file', 'File'), uploadFile);
router.get('/:projectId', getFiles);
router.delete('/:id', logActivity('delete_file', 'File'), deleteFile);

module.exports = router;
