// c:\Users\hp\Desktop\S2creation\backend\routes\moduleRoutes.js
const express = require('express');
const router = express.Router();
const { getModules, createModule, updateModule, deleteModule, getTasks, createTask, updateTask, deleteTask } = require('../controllers/moduleController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { logActivity } = require('../middleware/activityLogger');

router.use(protect);

// Module Routes
router.route('/projects/:projectId/modules')
  .get(getModules)
  .post(isAdmin, logActivity('create_module', 'Module'), createModule);

router.route('/modules/:id')
  .put(isAdmin, logActivity('update_module', 'Module'), updateModule)
  .delete(isAdmin, logActivity('delete_module', 'Module'), deleteModule);

// Task Routes
router.route('/modules/:moduleId/tasks')
  .get(getTasks)
  .post(isAdmin, logActivity('create_task', 'Task'), createTask);

router.route('/tasks/:id')
  .put(isAdmin, logActivity('update_task', 'Task'), updateTask)
  .delete(isAdmin, logActivity('delete_task', 'Task'), deleteTask);

module.exports = router;
