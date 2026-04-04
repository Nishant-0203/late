const { log } = require('../utils/logger');
const User = require('../models/User');
const { clerkClient } = require('@clerk/clerk-sdk-node');

/**
 * User Controller - Handles user-related operations
 */

/**
 * Set user role
 * POST /api/users/set-role
 */
const setUserRole = async (req, res) => {
  try {
    const { role, adminCode } = req.body;
    
    // Get the actual Clerk user ID (format: user_xxxxx)
    const clerkUserId = req.auth.clerkUserId;
    log.info('📝 Using Clerk User ID:', clerkUserId);

    // Validate role
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "user" or "admin".',
      });
    }

    // Verify admin code if admin role is selected
    if (role === 'admin') {
      const ADMIN_ACCESS_CODE = process.env.ADMIN_ACCESS_CODE || 'ADMIN2024';
      
      if (adminCode !== ADMIN_ACCESS_CODE) {
        return res.status(403).json({
          success: false,
          message: 'Invalid admin access code.',
        });
      }
    }

    // Update Clerk metadata
    try {
      await clerkClient.users.updateUserMetadata(clerkUserId, {
        publicMetadata: {
          role: role,
        },
      });
    } catch (clerkError) {
      log.error('Clerk metadata update error:', clerkError);
      // Continue even if Clerk update fails
    }

    // Find or create user in database (use MongoDB _id which is userId)
    let user = await User.findById(req.auth.userId);
    
    if (!user) {
      // Create new user if doesn't exist
      user = await User.create({
        _id: req.auth.userId,
        clerkId: clerkUserId,
        email: req.auth.email || '',
        name: req.auth.name || 'User',
        role,
      });
    } else {
      // Update existing user role
      user.role = role;
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: `Role successfully set to ${role}`,
      data: {
        role: user.role,
      },
    });
  } catch (error) {
    log.error('Set user role error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to set user role.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get current user profile
 * GET /api/users/profile
 */
const getUserProfile = async (req, res) => {
  try {
    const userId = req.auth.userId;

    const user = await User.findById(userId).populate('badges');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        clerkId: user.clerkId,
        email: user.email,
        name: user.name,
        role: user.role,
        stats: user.stats,
        badges: user.badges,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    log.error('Get user profile error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get user profile.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  setUserRole,
  getUserProfile,
};
