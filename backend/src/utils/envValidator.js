/**
 * Environment Variables Validator
 * Ensures all required environment variables are present and valid on startup
 */

const { log } = require('../utils/logger');

// Required environment variables with descriptions
const REQUIRED_ENV_VARS = {
  PORT: {
    description: 'Server port number',
    default: '5000',
    validate: (value) => !isNaN(value) && parseInt(value) > 0 && parseInt(value) < 65536,
  },
  MONGODB_URI: {
    description: 'MongoDB connection string',
    required: true,
    validate: (value) => value.startsWith('mongodb://') || value.startsWith('mongodb+srv://'),
  },
  CLERK_PUBLISHABLE_KEY: {
    description: 'Clerk publishable key',
    required: true,
    validate: (value) => value.startsWith('pk_'),
  },
  CLERK_SECRET_KEY: {
    description: 'Clerk secret key',
    required: true,
    validate: (value) => value.startsWith('sk_'),
  },
  NODE_ENV: {
    description: 'Node environment',
    default: 'development',
    validate: (value) => ['development', 'production', 'test'].includes(value),
  },
};

// Optional environment variables with defaults
const OPTIONAL_ENV_VARS = {
  GEMINI_API_KEY: {
    description: 'Google Gemini API key',
    default: null,
  },
  OPENAI_API_KEY: {
    description: 'OpenAI API key',
    default: null,
  },
  ALLOWED_ORIGINS: {
    description: 'Comma-separated list of allowed CORS origins',
    default: 'http://localhost:3000,http://localhost:5173',
  },
  RATE_LIMIT_WINDOW_MS: {
    description: 'Rate limit window in milliseconds',
    default: '900000', // 15 minutes
    validate: (value) => !isNaN(value) && parseInt(value) > 0,
  },
  RATE_LIMIT_MAX_REQUESTS: {
    description: 'Maximum requests per window',
    default: '100',
    validate: (value) => !isNaN(value) && parseInt(value) > 0,
  },
  MAX_TAB_SWITCHES: {
    description: 'Maximum allowed tab switches during exam',
    default: '2',
    validate: (value) => !isNaN(value) && parseInt(value) >= 0,
  },
  LOG_LEVEL: {
    description: 'Logging level',
    default: 'info',
    validate: (value) => ['error', 'warn', 'info', 'http', 'debug'].includes(value),
  },
};

/**
 * Validate environment variables on startup
 * @throws {Error} If required variables are missing or invalid
 */
const validateEnv = () => {
  const errors = [];
  const warnings = [];

  log.info('🔍 Validating environment variables...');

  // Check required variables
  for (const [key, config] of Object.entries(REQUIRED_ENV_VARS)) {
    const value = process.env[key];

    if (!value && !config.default) {
      errors.push(`Missing required environment variable: ${key} - ${config.description}`);
      continue;
    }

    const finalValue = value || config.default;

    if (config.validate && !config.validate(finalValue)) {
      errors.push(`Invalid value for ${key}: ${finalValue}`);
      continue;
    }

    // Set default if not present
    if (!value && config.default) {
      process.env[key] = config.default;
      warnings.push(`Using default value for ${key}: ${config.default}`);
    }
  }

  // Check optional variables and set defaults
  for (const [key, config] of Object.entries(OPTIONAL_ENV_VARS)) {
    const value = process.env[key];

    if (!value && config.default) {
      process.env[key] = config.default;
      log.debug(`Using default value for ${key}: ${config.default}`);
    }

    if (value && config.validate && !config.validate(value)) {
      warnings.push(`Invalid value for ${key}: ${value}. Using default: ${config.default}`);
      process.env[key] = config.default;
    }
  }

  // Report warnings
  if (warnings.length > 0) {
    warnings.forEach(warning => log.warn(warning));
  }

  // Report errors and exit if any
  if (errors.length > 0) {
    log.error('❌ Environment validation failed:');
    errors.forEach(error => log.error(`  - ${error}`));
    log.error('Please check your .env file and ensure all required variables are set correctly.');
    throw new Error('Environment validation failed');
  }

  log.info('✅ Environment variables validated successfully');
  
  // Log important configuration (sanitized)
  log.info('Configuration:', {
    environment: process.env.NODE_ENV,
    port: process.env.PORT,
    database: process.env.MONGODB_URI ? 'Configured' : 'Not configured',
    clerk: process.env.CLERK_SECRET_KEY ? 'Configured' : 'Not configured',
    geminiAI: process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here' ? 'Enabled' : 'Disabled',
    openAI: process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here' ? 'Enabled' : 'Disabled',
  });
};

/**
 * Get environment variable with type conversion
 */
const getEnv = (key, defaultValue = null, type = 'string') => {
  const value = process.env[key] || defaultValue;

  if (value === null || value === undefined) {
    return null;
  }

  switch (type) {
    case 'number':
    case 'int':
      return parseInt(value, 10);
    case 'float':
      return parseFloat(value);
    case 'boolean':
    case 'bool':
      return value === 'true' || value === '1' || value === true;
    case 'array':
      return value.split(',').map(item => item.trim());
    default:
      return value;
  }
};

module.exports = {
  validateEnv,
  getEnv,
};
