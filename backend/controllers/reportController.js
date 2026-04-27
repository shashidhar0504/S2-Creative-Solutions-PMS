// c:\Users\hp\Desktop\S2creation\backend\controllers\reportController.js
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const User = require('../models/User');

exports.getRevenueReport = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ status: 'paid' });
    const totalRevenue = invoices.reduce((acc, curr) => acc + curr.total, 0);

    const monthlyRevenue = await Invoice.aggregate([
      { $match: { status: 'paid' } },
      { $group: {
          _id: { month: { $month: "$paidAt" }, year: { $year: "$paidAt" } },
          total: { $sum: "$total" }
      }},
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    res.status(200).json({ success: true, data: { totalRevenue, monthlyRevenue } });
  } catch (error) {
    next(error);
  }
};

exports.getProjectsReport = async (req, res, next) => {
  try {
    const projectStats = await Project.aggregate([
      { $group: {
          _id: "$status",
          count: { $sum: 1 }
      }}
    ]);
    res.status(200).json({ success: true, data: projectStats });
  } catch (error) {
    next(error);
  }
};

exports.getActivityReport = async (req, res, next) => {
  try {
    const totalClients = await User.countDocuments({ role: 'client' });
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const pendingInvoices = await Invoice.countDocuments({ status: { $in: ['draft', 'sent', 'overdue'] } });

    res.status(200).json({ success: true, data: { totalClients, activeProjects, pendingInvoices } });
  } catch (error) {
    next(error);
  }
};
