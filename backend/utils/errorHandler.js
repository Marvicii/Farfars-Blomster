/**
 * Error Handler Middleware
 * Centralized error handling and response formatting
 */

/**
 * Async error wrapper - catches errors from async route handlers
 * Prevents try-catch boilerplate in every route
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Standardized error response
 */
export function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

/**
 * Standardized success response (optional - for consistency)
 */
export function sendSuccess(res, data = {}, status = 200) {
  return res.status(status).json(data);
}

/**
 * Error handler middleware - attach to Express app with app.use(errorHandler)
 */
export function errorHandler(err, req, res, next) {
  console.error("[ERROR]", err.message);

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return sendError(res, 401, "Invalid or expired token");
  }

  // Database errors
  if (err.name === "QueryFailedError") {
    return sendError(res, 500, "Database error");
  }

  // Validation errors
  if (err.name === "ValidationError") {
    return sendError(res, 400, err.message);
  }

  // Default error
  const status = err.status || 500;
  const message = err.message || "Internal server error";
  return sendError(res, status, message);
}
