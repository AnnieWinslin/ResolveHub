// 404 handler for unknown routes
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Global error handler returning consistent JSON responses
const errorHandler = (err, _req, res, _next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // MySQL duplicate entry error
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with this unique value already exists.';
  }

  // MySQL missing required field / invalid value
  if (
    err.code === 'ER_BAD_NULL_ERROR' ||
    err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' ||
    err.code === 'WARN_DATA_TRUNCATED'
  ) {
    statusCode = 400;
    message = 'Invalid or missing data provided.';
  }

  // MySQL connection errors
  if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    statusCode = 503;
    message = 'Database connection is unavailable. Please make sure MySQL is running.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
