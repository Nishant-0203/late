const { clerkClient } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');

/**
 * Middleware to require authentication via Clerk
 * Verifies the Clerk session and attaches user info to req.auth
 */
const requireAuth = async (req, res, next) => {
  try {
    // Get the session token from Authorization header
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No token provided.',
      });
    }

    // Verify the session token with Clerk
    const sessionClaims = await clerkClient.verifyToken(token);
    
    if (!sessionClaims) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
      });
    }

    // Get the user from Clerk
    const clerkUser = await clerkClient.users.getUser(sessionClaims.sub);
    
    if (!clerkUser) {
      return res.status(401).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Find or create user in our database
    let user = await User.findOne({ clerkUserId: clerkUser.id });
    
    if (!user) {
      // Create new user in our database
      user = await User.create({
        clerkUserId: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
        role: clerkUser.publicMetadata?.role || 'user',
      });
    } else {
      // Update role if it changed in Clerk
      if (clerkUser.publicMetadata?.role && user.role !== clerkUser.publicMetadata.role) {
        user.role = clerkUser.publicMetadata.role;
        await user.save();
      }
      
      // Update last active
      await user.updateLastActive();
    }

    // Attach user info to request
    req.auth = {
      userId: user._id,
      clerkUserId: clerkUser.id,
      email: user.email,
      name: user.name,
      role: user.role,
      user: user,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    
    if (error.message?.includes('token')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Authentication failed.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = requireAuth;
