// c:\Users\hp\Desktop\S2creation\backend\controllers\invoiceController.js
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');

exports.getInvoices = async (req, res, next) => {
  try {
    let query;
    if (req.user.role === 'admin') {
      query = Invoice.find().populate('clientId', 'name email company').populate('projectId', 'title');
    } else {
      query = Invoice.find({ clientId: req.user._id }).populate('projectId', 'title');
    }
    const invoices = await query;
    res.status(200).json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.create(req.body);
    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

exports.updateInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

exports.deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    // Also delete associated payments
    await Payment.deleteMany({ invoiceId: req.params.id });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

exports.createPayment = async (req, res, next) => {
  try {
    const payment = await Payment.create(req.body);
    
    // Update invoice status if fully paid
    const invoice = await Invoice.findById(req.body.invoiceId);
    if (invoice) {
      const allPayments = await Payment.find({ invoiceId: req.body.invoiceId, status: 'completed' });
      const totalPaid = allPayments.reduce((acc, curr) => acc + curr.amount, 0);
      
      if (totalPaid >= invoice.total) {
        invoice.status = 'paid';
        invoice.paidAt = new Date();
        await invoice.save();
      }
    }

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};
