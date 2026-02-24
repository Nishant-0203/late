/**
 * Validation Middleware
 * Validates request body, params, or query against Joi schemas
 */

const { ValidationError } = require('../utils/errors');
const { log } = require('../utils/logger');

/**
 * Create a validation middleware for a given schema
 * @param {Object} schema - Joi schema
 * @param {string} source - 'body', 'params', 'query', 'headers'
 * @returns {Function} Express middleware
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const dataToValidate = req[source];

    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false, // Return all errors, not just the first one
      stripUnknown: true, // Remove unknown keys
      convert: true, // Type conversion
    });

    if (error) {
      const errors = {};
      error.details.forEach(detail => {
        const key = detail.path.join('.');
        errors[key] = detail.message;
      });

      log.warn('Validation failed', { source, errors });

      throw new ValidationError('Validation failed', errors);
    }

    // Replace request data with validated and sanitized value
    req[source] = value;
    next();
  };
};

/**
 * Validate multiple sources (body + query, etc.)
 */
const validateMultiple = (schemas) => {
  return (req, res, next) => {
    const allErrors = {};

    for (const [source, schema] of Object.entries(schemas)) {
      const dataToValidate = req[source];

      const { error, value } = schema.validate(dataToValidate, {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });

      if (error) {
        error.details.forEach(detail => {
          const key = `${source}.${detail.path.join('.')}`;
          allErrors[key] = detail.message;
        });
      } else {
        req[source] = value;
      }
    }

    if (Object.keys(allErrors).length > 0) {
      log.warn('Multi-source validation failed', { errors: allErrors });
      throw new ValidationError('Validation failed', allErrors);
    }

    next();
  };
};

module.exports = {
  validate,
  validateMultiple,
};
