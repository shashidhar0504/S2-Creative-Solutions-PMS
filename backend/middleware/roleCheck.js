// c:\Users\hp\Desktop\S2creation\backend\middleware\roleCheck.js
exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
  }
};

exports.isClient = (req, res, next) => {
  if (req.user && req.user.role === 'client') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Client only.' });
  }
};

exports.isOwnerOrAdmin = (model, idField = '_id') => {
  return async (req, res, next) => {
    try {
      if (req.user.role === 'admin') return next();

      const resourceId = req.params.id;
      const doc = await model.findById(resourceId);

      if (!doc) {
        return res.status(404).json({ success: false, message: 'Resource not found' });
      }

      // If document belongs to client
      if (doc.clientId && doc.clientId.toString() === req.user._id.toString()) {
        return next();
      }
      
      // If user profile
      if (doc[idField] && doc[idField].toString() === req.user._id.toString()) {
        return next();
      }

      return res.status(403).json({ success: false, message: 'Access denied. Not the owner.' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server Error in role check' });
    }
  };
};
