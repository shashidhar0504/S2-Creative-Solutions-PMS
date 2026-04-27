// c:\Users\hp\Desktop\S2creation\backend\controllers\logController.js
const ActivityLog = require('../models/ActivityLog');

exports.getLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const startIndex = (page - 1) * limit;

    const logs = await ActivityLog.find()
      .populate('actorId', 'name email role')
      .sort('-createdAt')
      .skip(startIndex)
      .limit(limit);

    const total = await ActivityLog.countDocuments();

    res.status(200).json({
      success: true,
      count: logs.length,
      pagination: {
        current: page,
        total: Math.ceil(total / limit)
      },
      data: logs
    });
  } catch (error) {
    next(error);
  }
};
