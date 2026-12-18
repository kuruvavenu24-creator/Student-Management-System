import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { logger as defaultLogger } from '../config/logger.js';
import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/response.js';

const mapZodIssues = (zodError) =>
  zodError.issues.map((issue) => ({
    field: issue.path.join('.') || 'request',
    message: issue.message,
    code: issue.code,
  }));

/**
 * Build the global Express error-handling middleware with production-safe masking.
 * @param {object} [options]
 * @param {import('pino').Logger} [options.appLogger]
 * @param {boolean} [options.isProduction]
 * @returns {import('express').ErrorRequestHandler}
 */
export const createErrorHandler = ({
  appLogger = defaultLogger,
  isProduction = env.isProduction,
} = {}) => (err, req, res, _next) => {
  if (res.headersSent) {
    return;
  }

  const requestId = req.requestId;

  if (err instanceof AppError) {
    appLogger.warn(
      { requestId, statusCode: err.statusCode, code: err.code },
      err.message
    );
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
      code: err.code,
    });
  }

  if (err instanceof ZodError) {
    const issues = mapZodIssues(err);
    appLogger.warn({ requestId, issueCount: issues.length }, 'Schema validation error');
    return sendError(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      message: 'Request validation failed',
      errors: issues,
      code: ERROR_CODES.VALIDATION_ERROR,
    });
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err)) {
    appLogger.warn({ requestId }, 'Malformed JSON request payload');
    return sendError(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      message: 'Malformed JSON request payload',
      errors: [],
      code: ERROR_CODES.INVALID_JSON,
    });
  }

  if (err?.type === 'entity.too.large' || err?.status === 413) {
    appLogger.warn({ requestId }, 'Payload exceeded configured size limit');
    return sendError(res, {
      statusCode: HTTP_STATUS.PAYLOAD_TOO_LARGE,
      message: 'Request payload exceeds the maximum allowed size',
      errors: [],
      code: ERROR_CODES.PAYLOAD_TOO_LARGE,
    });
  }

  appLogger.error(
    {
      requestId,
      errName: err?.name || 'Error',
      errMessage: isProduction ? 'Masked internal error' : err?.message,
    },
    'Unhandled application error'
  );

  return sendError(res, {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: 'An unexpected internal error occurred',
    errors: [],
    code: ERROR_CODES.INTERNAL_SERVER_ERROR,
  });
};

export const errorHandler = createErrorHandler();
