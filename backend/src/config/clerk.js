const { log } = require('../utils/logger');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');

// Clerk configuration
const clerkConfig = {
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
};

// Validate Clerk configuration
const validateClerkConfig = () => {
  if (!process.env.CLERK_PUBLISHABLE_KEY) {
    throw new Error('CLERK_PUBLISHABLE_KEY is required');
  }
  if (!process.env.CLERK_SECRET_KEY) {
    throw new Error('CLERK_SECRET_KEY is required');
  }
};

// Export Clerk middleware
const requireAuth = ClerkExpressRequireAuth({
  onError: (error) => {
    log.error('Clerk authentication error:', error);
  }
});

module.exports = {
  clerkConfig,
  validateClerkConfig,
  requireAuth,
};
