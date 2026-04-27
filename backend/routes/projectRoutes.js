// c:\Users\hp\Desktop\S2creation\backend\routes\projectRoutes.js
const express = require('express');
const router = express.Router();
const { getProjects, createProject, getProject, updateProject, deleteProject } = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { logActivity } = require('../middleware/activityLogger');

router.use(protect);

router.route('/')
  .get(getProjects)
  .post(isAdmin, logActivity('create_project', 'Project'), createProject);

router.route('/:id')
  .get(getProject)
  .put(isAdmin, logActivity('update_project', 'Project'), updateProject)
  .delete(isAdmin, logActivity('delete_project', 'Project'), deleteProject);

module.exports = router;
