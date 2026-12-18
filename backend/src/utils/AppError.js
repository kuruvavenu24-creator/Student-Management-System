import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';

/**
 * Operational application error carrying HTTP status, error code, and validation details.
 */
export class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode]
   * @param {object} [options]
   * @param {string} [options.code]
   * @param {Array<object>} [options.errors]
   */
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, options = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = options.code ?? ERROR_CODES.INTERNAL_SERVER_ERROR;
    this.errors = Array.isArray(options.errors) ? options.errors : [];
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  /**
   * Build a consistent 501 error for database-dependent endpoints prior to MySQL integration.
   * @param {string} [message]
   * @returns {AppError}
   */
  static databasePending(message = 'This endpoint is awaiting database integration') {
    return new AppError(message, HTTP_STATUS.NOT_IMPLEMENTED, {
      code: ERROR_CODES.DATABASE_INTEGRATION_PENDING,
      errors: [],
    });
  }
}
