// c:\Users\hp\Desktop\S2creation\backend\middleware\activityLogger.js
const ActivityLog = require('../models/ActivityLog');

exports.logActivity = (action, targetModel) => {
  return async (req, res, next) => {
    // Intercept response to only log on success
    const originalSend = res.send;
    
    res.send = function (body) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const log = new ActivityLog({
            actorId: req.user ? req.user._id : null,
            action: action,
            targetModel: targetModel,
            targetId: req.params.id || null, // Best effort
            details: `Route: ${req.originalUrl}, Method: ${req.method}`,
            ipAddress: req.ip
          });
          log.save().catch(err => console.error('Error saving activity log', err));
        } catch (error) {
          console.error('Activity Logging Error:', error);
        }
      }
      originalSend.call(this, body);
    };
    
    next();
  };
};
