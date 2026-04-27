// c:\Users\hp\Desktop\S2creation\backend\routes\invoiceRoutes.js
const express = require('express');
const router = express.Router();
const { getInvoices, createInvoice, updateInvoice, deleteInvoice, createPayment } = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { logActivity } = require('../middleware/activityLogger');

router.use(protect);

router.route('/invoices')
  .get(getInvoices)
  .post(isAdmin, logActivity('create_invoice', 'Invoice'), createInvoice);

router.route('/invoices/:id')
  .put(isAdmin, logActivity('update_invoice', 'Invoice'), updateInvoice)
  .delete(isAdmin, logActivity('delete_invoice', 'Invoice'), deleteInvoice);

router.post('/payments', isAdmin, logActivity('create_payment', 'Payment'), createPayment);

module.exports = router;
