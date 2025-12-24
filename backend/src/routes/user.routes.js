const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const requireAuth = require('../middlewares/requireAuth');

// Apply auth middleware to all routes
router.use(requireAuth);

// Set user role
router.post('/set-role', userController.setUserRole);

// Get user profile
router.get('/profile', userController.getUserProfile);

module.exports = router;
