/**
 * Centralized API Error class.
 *
 * Throw ApiError instances from controllers/services and the global
 * error handler in server.js will format them into consistent responses:
 *   { success: false, error: { message, code } }
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Human-readable error message
   * @param {string} [code] - Machine-readable error code (e.g. 'DUPLICATE_ATTENDANCE')
   */
  constructor(statusCode, message, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || `ERR_${statusCode}`;
    this.name = 'ApiError';
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, code) {
    return new ApiError(400, message, code || 'BAD_REQUEST');
  }

  static unauthorized(message, code) {
    return new ApiError(401, message, code || 'UNAUTHORIZED');
  }

  static forbidden(message, code) {
    return new ApiError(403, message, code || 'FORBIDDEN');
  }

  static notFound(message, code) {
    return new ApiError(404, message, code || 'NOT_FOUND');
  }

  static conflict(message, code) {
    return new ApiError(409, message, code || 'CONFLICT');
  }

  static internal(message, code) {
    return new ApiError(500, message, code || 'INTERNAL_ERROR');
  }
}

module.exports = ApiError;
