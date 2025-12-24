const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const requireAuth = require('../middlewares/requireAuth');

// Apply auth middleware to all routes
router.use(requireAuth);

// Get user dashboard
router.get('/', dashboardController.getDashboard);

// Get detailed statistics
router.get('/stats', dashboardController.getDetailedStats);

// Get user badges
router.get('/badges', dashboardController.getUserBadges);

// Get score trends
router.get('/trends', dashboardController.getScoreTrends);

// Get recent exams
router.get('/recent-exams', dashboardController.getRecentExams);

// Get global leaderboard
router.get('/leaderboard', dashboardController.getLeaderboard);

module.exports = router;
