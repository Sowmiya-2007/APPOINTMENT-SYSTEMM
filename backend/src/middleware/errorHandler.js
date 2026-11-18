/**
 * Centralized Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;

  if (process.env.NODE_ENV === 'development' || statusCode === 500) {
    console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);
    if (statusCode === 500 && err.stack) {
      console.error(err.stack);
    }
  }

  res.status(statusCode).json({
    success: false,
    error: err.message || 'An unexpected internal server error occurred.',
    details: err.details || null,
  });
};

module.exports = errorHandler;
