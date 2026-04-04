const { log } = require('../utils/logger');
/**
 * Middleware to require admin role
 * Must be used after requireAuth middleware
 */
const requireAdmin = (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.auth || !req.auth.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    // Check if user has admin role
    if (req.auth.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
        requiredRole: 'admin',
        currentRole: req.auth.role,
      });
    }

    // User is admin, proceed
    next();
  } catch (error) {
    log.error('Admin authorization error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Authorization check failed.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = requireAdmin;
