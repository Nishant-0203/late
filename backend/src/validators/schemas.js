/**
 * Request Validation Schemas using Joi
 * Centralized validation for all API endpoints
 */

const Joi = require('joi');
const {
  EXAM_CATEGORIES,
  DIFFICULTY_LEVELS,
  VALIDATION,
  USER_ROLES,
} = require('../config/constants');

// Custom validators
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/, 'valid ObjectId');

// Auth Schemas
const authSchemas = {
  selectRole: Joi.object({
    role: Joi.string().valid(...Object.values(USER_ROLES)).required(),
    adminCode: Joi.when('role', {
      is: USER_ROLES.ADMIN,
      then: Joi.string().required(),
      otherwise: Joi.forbidden(),
    }),
  }),
};

// Exam Schemas
const examSchemas = {
  createExam: Joi.object({
    title: Joi.string().trim().min(3).max(VALIDATION.MAX_TITLE_LENGTH).required(),
    description: Joi.string().trim().min(10).max(VALIDATION.MAX_DESCRIPTION_LENGTH).required(),
    category: Joi.string().valid(...Object.values(EXAM_CATEGORIES)).required(),
    difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)).required(),
    duration: Joi.number().integer().min(VALIDATION.MIN_EXAM_DURATION).max(VALIDATION.MAX_EXAM_DURATION).required(),
    totalMarks: Joi.number().integer().min(VALIDATION.MIN_MARKS).max(VALIDATION.MAX_MARKS).required(),
    passingMarks: Joi.number().integer().min(0).max(Joi.ref('totalMarks')).required(),
    negativeMarking: Joi.object({
      enabled: Joi.boolean(),
      marksPerWrong: Joi.number().min(0).max(10),
    }).default({ enabled: false, marksPerWrong: 0 }),
    startTime: Joi.date().iso().required(),
    endTime: Joi.date().iso().min(Joi.ref('startTime')).required(),
    instructions: Joi.string().trim().max(5000),
    tags: Joi.array().items(Joi.string().trim()).max(10),
    settings: Joi.object({
      shuffleQuestions: Joi.boolean(),
      shuffleOptions: Joi.boolean(),
      showResultImmediately: Joi.boolean(),
      allowReview: Joi.boolean(),
      requireFullscreen: Joi.boolean(),
      preventTabSwitch: Joi.boolean(),
      preventCopyPaste: Joi.boolean(),
      maxAttempts: Joi.number().integer().min(1).max(10),
    }),
    questions: Joi.array().items(
      Joi.object({
        questionText: Joi.string().trim().min(5).max(1000).required(),
        options: Joi.array().items(Joi.string().trim()).length(4).required(),
        correctAnswer: Joi.number().integer().min(0).max(3).required(),
        explanation: Joi.string().trim().max(500),
        marks: Joi.number().integer().min(1).max(100).required(),
        difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)),
      })
    ).min(VALIDATION.MIN_QUESTIONS).max(VALIDATION.MAX_QUESTIONS),
  }),

  updateExam: Joi.object({
    title: Joi.string().trim().min(3).max(VALIDATION.MAX_TITLE_LENGTH),
    description: Joi.string().trim().min(10).max(VALIDATION.MAX_DESCRIPTION_LENGTH),
    category: Joi.string().valid(...Object.values(EXAM_CATEGORIES)),
    difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)),
    duration: Joi.number().integer().min(VALIDATION.MIN_EXAM_DURATION).max(VALIDATION.MAX_EXAM_DURATION),
    totalMarks: Joi.number().integer().min(VALIDATION.MIN_MARKS).max(VALIDATION.MAX_MARKS),
    passingMarks: Joi.number().integer().min(0),
    startTime: Joi.date().iso(),
    endTime: Joi.date().iso(),
    isPublished: Joi.boolean(),
    instructions: Joi.string().trim().max(5000),
    tags: Joi.array().items(Joi.string().trim()).max(10),
    settings: Joi.object({
      shuffleQuestions: Joi.boolean(),
      shuffleOptions: Joi.boolean(),
      showResultImmediately: Joi.boolean(),
      allowReview: Joi.boolean(),
      requireFullscreen: Joi.boolean(),
      preventTabSwitch: Joi.boolean(),
      preventCopyPaste: Joi.boolean(),
      maxAttempts: Joi.number().integer().min(1).max(10),
    }),
  }).min(1),

  queryExams: Joi.object({
    category: Joi.string().valid(...Object.values(EXAM_CATEGORIES)),
    difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)),
    status: Joi.string().valid('active', 'upcoming', 'ended'),
    search: Joi.string().trim().max(100),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
};

// Question Schemas
const questionSchemas = {
  addQuestions: Joi.object({
    questions: Joi.array().items(
      Joi.object({
        questionText: Joi.string().trim().min(5).max(1000).required(),
        options: Joi.array().items(Joi.string().trim()).length(4).required(),
        correctAnswer: Joi.number().integer().min(0).max(3).required(),
        explanation: Joi.string().trim().max(500),
        marks: Joi.number().integer().min(1).max(100).required(),
        difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)),
        order: Joi.number().integer().min(0),
      })
    ).min(1).max(100).required(),
  }),
};

// Attempt Schemas
const attemptSchemas = {
  submitAnswer: Joi.object({
    questionId: objectId.required(),
    selectedOption: Joi.number().integer().min(0).max(3).allow(null),
  }),

  reportViolation: Joi.object({
    type: Joi.string().valid('TAB_SWITCH', 'FULLSCREEN_EXIT', 'COPY_PASTE', 'TAB_BLUR').required(),
    message: Joi.string().trim().max(200),
  }),
};

// AI Generation Schemas
const aiSchemas = {
  generateExam: Joi.object({
    category: Joi.string().valid(...Object.values(EXAM_CATEGORIES)).required(),
    difficulty: Joi.string().valid(...Object.values(DIFFICULTY_LEVELS)).required(),
    numberOfQuestions: Joi.number().integer().min(VALIDATION.MIN_AI_QUESTIONS).max(VALIDATION.MAX_AI_QUESTIONS).required(),
    topic: Joi.string().trim().min(3).max(100),
    description: Joi.string().trim().min(5).max(500),
    totalMarks: Joi.number().integer().min(VALIDATION.MIN_MARKS).max(VALIDATION.MAX_MARKS),
    passingMarks: Joi.number().integer().min(0),
  }),
};

// Pagination Schema
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().trim(),
  sortOrder: Joi.string().valid('asc', 'desc', 'ascending', 'descending').default('desc'),
});

module.exports = {
  authSchemas,
  examSchemas,
  questionSchemas,
  attemptSchemas,
  aiSchemas,
  paginationSchema,
  objectId,
};
