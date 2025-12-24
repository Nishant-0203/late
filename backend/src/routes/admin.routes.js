const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const requireAuth = require('../middlewares/requireAuth');
const requireAdmin = require('../middlewares/requireAdmin');

// Apply auth and admin middleware to all routes
router.use(requireAuth);
router.use(requireAdmin);

// Admin dashboard stats
router.get('/stats', adminController.getAdminStats);

// Exam management routes
router.post('/exams', adminController.createExam);
router.put('/exams/:examId', adminController.updateExam);
router.delete('/exams/:examId', adminController.deleteExam);
router.patch('/exams/:examId/publish', adminController.togglePublishExam);

// Question management routes
router.post('/exams/:examId/questions', adminController.addQuestion);
router.post('/exams/:examId/questions/bulk', adminController.addBulkQuestions);
router.put('/questions/:questionId', adminController.updateQuestion);
router.delete('/questions/:questionId', adminController.deleteQuestion);

// Analytics routes
router.get('/exams/:examId/analytics', adminController.getExamAnalytics);

// User management routes
router.get('/users', adminController.getAllUsers);
router.get('/users/:userId/performance', adminController.getUserPerformance);

module.exports = router;
