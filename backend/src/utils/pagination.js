/**
 * Pagination Utility
 * Helper functions for implementing consistent pagination across endpoints
 */

const { PAGINATION } = require('../config/constants');

/**
 * Extract pagination parameters from request
 * @param {Object} req - Express request object
 * @returns {Object} Pagination options
 */
const getPaginationParams = (req) => {
  const page = parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(
    parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );
  const skip = (page - 1) * limit;

  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' || req.query.sortOrder === 'ascending' ? 1 : -1;

  return {
    page,
    limit,
    skip,
    sort: { [sortBy]: sortOrder },
  };
};

/**
 * Build mongoose query with pagination
 * @param {Model} Model - Mongoose model
 * @param {Object} query - Query filter
 * @param {Object} options - Pagination options
 * @param {Object} populate - Fields to populate
 * @returns {Promise<Object>} Paginated results
 */
const paginateQuery = async (Model, query = {}, options = {}, populate = null) => {
  const { page, limit, skip, sort } = options;

  // Execute count and find in parallel
  const [totalDocuments, documents] = await Promise.all([
    Model.countDocuments(query),
    Model.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate(populate)
      .lean(), // Use lean() for better performance (returns plain JS objects)
  ]);

  const totalPages = Math.ceil(totalDocuments / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    documents,
    pagination: {
      page,
      limit,
      totalDocuments,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null,
    },
  };
};

/**
 * Format paginated response
 * @param {Array} data - Documents
 * @param {Object} pagination - Pagination metadata
 * @param {string} message - Success message
 * @returns {Object} Formatted response
 */
const formatPaginatedResponse = (data, pagination, message = 'Data retrieved successfully') => {
  return {
    success: true,
    message,
    data,
    pagination,
  };
};

/**
 * Aggregate with pagination
 * @param {Model} Model - Mongoose model
 * @param {Array} pipeline - Aggregation pipeline
 * @param {Object} options - Pagination options
 * @returns {Promise<Object>} Paginated aggregation results
 */
const paginateAggregate = async (Model, pipeline = [], options = {}) => {
  const { page, limit, skip } = options;

  // Add pagination stages to pipeline
  const paginatedPipeline = [
    ...pipeline,
    {
      $facet: {
        metadata: [{ $count: 'totalDocuments' }],
        documents: [{ $skip: skip }, { $limit: limit }],
      },
    },
  ];

  const [result] = await Model.aggregate(paginatedPipeline);

  const totalDocuments = result.metadata[0]?.totalDocuments || 0;
  const documents = result.documents || [];
  const totalPages = Math.ceil(totalDocuments / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    documents,
    pagination: {
      page,
      limit,
      totalDocuments,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null,
    },
  };
};

module.exports = {
  getPaginationParams,
  paginateQuery,
  formatPaginatedResponse,
  paginateAggregate,
};
