/**
 * Frontend Constants
 * Centralized constants for the React application
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  TIMEOUT: 30000, // 30 seconds
};

// Exam Categories
export const EXAM_CATEGORIES = {
  PROGRAMMING: 'programming',
  MATHEMATICS: 'mathematics',
  SCIENCE: 'science',
  GENERAL_KNOWLEDGE: 'general-knowledge',
  LANGUAGE: 'language',
  BUSINESS: 'business',
  PRACTICE: 'practice',
  OTHER: 'other',
};

export const CATEGORY_LABELS = {
  [EXAM_CATEGORIES.PROGRAMMING]: 'Programming',
  [EXAM_CATEGORIES.MATHEMATICS]: 'Mathematics',
  [EXAM_CATEGORIES.SCIENCE]: 'Science',
  [EXAM_CATEGORIES.GENERAL_KNOWLEDGE]: 'General Knowledge',
  [EXAM_CATEGORIES.LANGUAGE]: 'Language',
  [EXAM_CATEGORIES.BUSINESS]: 'Business',
  [EXAM_CATEGORIES.PRACTICE]: 'Practice',
  [EXAM_CATEGORIES.OTHER]: 'Other',
};

// Difficulty Levels
export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
};

export const DIFFICULTY_COLORS = {
  [DIFFICULTY_LEVELS.EASY]: 'green',
  [DIFFICULTY_LEVELS.MEDIUM]: 'yellow',
  [DIFFICULTY_LEVELS.HARD]: 'orange',
  [DIFFICULTY_LEVELS.EXPERT]: 'red',
};

// Exam Status
export const EXAM_STATUS = {
  ACTIVE: 'active',
  UPCOMING: 'upcoming',
  ENDED: 'ended',
};

// Attempt Status
export const ATTEMPT_STATUS = {
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  AUTO_SUBMITTED: 'auto-submitted',
};

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

// Violation Types
export const VIOLATION_TYPES = {
  TAB_SWITCH: 'TAB_SWITCH',
  TAB_BLUR: 'TAB_BLUR',
  FULLSCREEN_EXIT: 'FULLSCREEN_EXIT',
  COPY_PASTE: 'COPY_PASTE',
  TIME_EXPIRED: 'TIME_EXPIRED',
};

// Time Constants (in milliseconds)
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  WARNING_TIME: 5 * 60, // 5 minutes in seconds
  CRITICAL_TIME: 60, // 1 minute in seconds
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// Notification Types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  EXAMS: '/exams',
  EXAM_ATTEMPT: '/exam/:examId',
  RESULT: '/result/:attemptId',
  LEADERBOARD: '/leaderboard',
  AI_PRACTICE: '/ai-practice',
  ADMIN: '/admin',
  ROLE_SELECTION: '/role-selection',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_ROLE: 'user_role',
  THEME: 'theme',
  EXAM_STATE: 'exam_state_',
};

// Validation Limits
export const VALIDATION = {
  MIN_EXAM_DURATION: 1, // minutes
  MAX_EXAM_DURATION: 300, // 5 hours
  MIN_QUESTIONS: 1,
  MAX_QUESTIONS: 100,
  MIN_AI_QUESTIONS: 1,
  MAX_AI_QUESTIONS: 50,
  MIN_TITLE_LENGTH: 3,
  MAX_TITLE_LENGTH: 200,
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 2000,
};

// Security
export const SECURITY = {
  MAX_TAB_SWITCHES: 2,
  MAX_FULLSCREEN_EXITS: 2,
  MAX_COPY_PASTE_ATTEMPTS: 5,
};

// UI Constants
export const UI = {
  NOTIFICATION_DURATION: 5000, // 5 seconds
  DEBOUNCE_DELAY: 300, // 300ms
  THROTTLE_DELAY: 1000, // 1 second
  ANIMATION_DURATION: 200, // 200ms
  MODAL_ANIMATION_DURATION: 300, // 300ms
};

// Badge Rarity Colors
export const BADGE_RARITY_COLORS = {
  common: 'gray',
  rare: 'blue',
  epic: 'purple',
  legendary: 'orange',
};

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: '#6366f1',
  SECONDARY: '#8b5cf6',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#3b82f6',
};

// Breakpoints (must match Tailwind config)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  EXAM_NOT_FOUND: 'Exam not found.',
  EXAM_NOT_ACTIVE: 'This exam is not currently active.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  EXAM_SUBMITTED: 'Exam submitted successfully!',
  ANSWER_SAVED: 'Answer saved automatically.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  EXAM_CREATED: 'Exam created successfully.',
};

export default {
  API_CONFIG,
  EXAM_CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTY_LEVELS,
  DIFFICULTY_COLORS,
  EXAM_STATUS,
  ATTEMPT_STATUS,
  USER_ROLES,
  VIOLATION_TYPES,
  TIME,
  PAGINATION,
  NOTIFICATION_TYPES,
  ROUTES,
  STORAGE_KEYS,
  VALIDATION,
  SECURITY,
  UI,
  BADGE_RARITY_COLORS,
  CHART_COLORS,
  BREAKPOINTS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
