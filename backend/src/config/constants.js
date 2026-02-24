/**
 * Application Constants
 * Centralized constants to avoid magic strings/numbers throughout the codebase
 */

// Exam Status
const EXAM_STATUS = {
  ACTIVE: 'active',
  UPCOMING: 'upcoming',
  ENDED: 'ended',
};

// Exam Categories
const EXAM_CATEGORIES = {
  PROGRAMMING: 'programming',
  MATHEMATICS: 'mathematics',
  SCIENCE: 'science',
  GENERAL_KNOWLEDGE: 'general-knowledge',
  LANGUAGE: 'language',
  BUSINESS: 'business',
  PRACTICE: 'practice',
  OTHER: 'other',
};

// Difficulty Levels
const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
};

// Exam Attempt Status
const ATTEMPT_STATUS = {
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  AUTO_SUBMITTED: 'auto-submitted',
};

// User Roles
const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

// Violation Types
const VIOLATION_TYPES = {
  TAB_SWITCH: 'TAB_SWITCH',
  TAB_BLUR: 'TAB_BLUR',
  WINDOW_BLUR: 'WINDOW_BLUR',
  FULLSCREEN_EXIT: 'FULLSCREEN_EXIT',
  COPY_PASTE: 'COPY_PASTE',
  TIME_EXPIRED: 'TIME_EXPIRED',
};

// Badge Rarity
const BADGE_RARITY = {
  COMMON: 'common',
  RARE: 'rare',
  EPIC: 'epic',
  LEGENDARY: 'legendary',
};

// Badge Condition Types
const BADGE_CONDITION_TYPES = {
  EXAMS_COMPLETED: 'exams-completed',
  EXAMS_PASSED: 'exams-passed',
  AVERAGE_SCORE: 'average-score',
  PERFECT_SCORE: 'perfect-score',
  STREAK_DAYS: 'streak-days',
  FAST_COMPLETION: 'fast-completion',
};

// Time Constants (in milliseconds unless specified)
const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
};

// Pagination Defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// Rate Limiting
const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  MAX_REQUESTS_DEV: 1000,
  STRICT_MAX: 20,
  STRICT_MAX_DEV: 200,
  AI_GENERATION_MAX: 10, // AI generation limit per window
};

// Validation Limits
const VALIDATION = {
  MIN_EXAM_DURATION: 1, // minutes
  MAX_EXAM_DURATION: 300, // 5 hours
  MIN_QUESTIONS: 1,
  MAX_QUESTIONS: 100,
  MIN_MARKS: 1,
  MAX_MARKS: 1000,
  MIN_PASSWORD_LENGTH: 8,
  MAX_TITLE_LENGTH: 200,
  MAX_DESCRIPTION_LENGTH: 2000,
  MIN_AI_QUESTIONS: 1,
  MAX_AI_QUESTIONS: 50,
};

// Security
const SECURITY = {
  MAX_TAB_SWITCHES: 2,
  MAX_FULLSCREEN_EXITS: 2,
  MAX_COPY_PASTE_ATTEMPTS: 5,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
};

// Performance
const PERFORMANCE = {
  DB_QUERY_TIMEOUT: 30000, // 30 seconds
  DB_SOCKET_TIMEOUT: 45000, // 45 seconds
  CACHE_TTL: 5 * 60, // 5 minutes in seconds
  LONG_CACHE_TTL: 60 * 60, // 1 hour in seconds
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// API Response Messages
const MESSAGES = {
  // Success
  SUCCESS: 'Operation completed successfully',
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  
  // Errors
  INTERNAL_ERROR: 'An internal server error occurred',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'Access denied',
  VALIDATION_ERROR: 'Validation failed',
  
  // Auth
  INVALID_TOKEN: 'Invalid or expired authentication token',
  INVALID_CREDENTIALS: 'Invalid credentials',
  
  // Exam
  EXAM_NOT_FOUND: 'Exam not found',
  EXAM_NOT_ACTIVE: 'Exam is not currently active',
  EXAM_ALREADY_STARTED: 'You already have an in-progress attempt for this exam',
  EXAM_NO_QUESTIONS: 'This exam has no questions',
  EXAM_MAX_ATTEMPTS: 'Maximum attempts reached for this exam',
  
  // Attempt
  ATTEMPT_NOT_FOUND: 'Exam attempt not found',
  ATTEMPT_ALREADY_SUBMITTED: 'Exam already submitted',
  ATTEMPT_UNAUTHORIZED: 'Unauthorized to access this attempt',
};

// AI Models
const AI_MODELS = {
  GEMINI: 'gemini-2.5-flash',
  GEMINI_OLD: 'gemini-pro',
  OPENAI: 'gpt-3.5-turbo',
};

module.exports = {
  EXAM_STATUS,
  EXAM_CATEGORIES,
  DIFFICULTY_LEVELS,
  ATTEMPT_STATUS,
  USER_ROLES,
  VIOLATION_TYPES,
  BADGE_RARITY,
  BADGE_CONDITION_TYPES,
  TIME,
  PAGINATION,
  RATE_LIMIT,
  VALIDATION,
  SECURITY,
  PERFORMANCE,
  HTTP_STATUS,
  MESSAGES,
  AI_MODELS,
};
