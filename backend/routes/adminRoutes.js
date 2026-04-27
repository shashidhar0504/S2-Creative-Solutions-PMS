// c:\Users\hp\Desktop\S2creation\backend\routes\adminRoutes.js
const express = require('express');
const router = express.Router();
const { getClients, createClient, getClient, updateClient, deleteClient } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { logActivity } = require('../middleware/activityLogger');

router.use(protect);
router.use(isAdmin);

router.route('/clients')
  .get(getClients)
  .post(logActivity('create_client', 'User'), createClient);

router.route('/clients/:id')
  .get(getClient)
  .put(logActivity('update_client', 'User'), updateClient)
  .delete(logActivity('delete_client', 'User'), deleteClient);

module.exports = router;
