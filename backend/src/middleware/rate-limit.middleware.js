import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { sendError } from '../utils/response.js';

/**
 * Build a JSON-standardized Express rate limiter middleware.
 * @param {object} options
 * @param {number} options.windowMs
 * @param {number} options.max
 * @param {string} [options.message]
 * @returns {import('express').RequestHandler}
 */
export const createRateLimiter = ({
  windowMs,
  max,
  message = 'Too many requests, please try again later',
}) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) =>
      sendError(res, {
        statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
        message,
        errors: [],
        code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      }),
  });

/**
 * General API rate limiter protecting endpoints from abuse.
 * @param {object} [overrides]
 * @returns {import('express').RequestHandler}
 */
export const createApiRateLimiter = (overrides = {}) =>
  createRateLimiter({
    windowMs: overrides.windowMs ?? env.RATE_LIMIT_WINDOW_MS,
    max: overrides.max ?? env.RATE_LIMIT_MAX_REQUESTS,
    message: 'Too many API requests, please try again later',
  });

/**
 * Stricter rate limiter reserved for authentication and credential recovery routes.
 * @param {object} [overrides]
 * @returns {import('express').RequestHandler}
 */
export const createAuthRateLimiter = (overrides = {}) =>
  createRateLimiter({
    windowMs: overrides.windowMs ?? env.AUTH_RATE_LIMIT_WINDOW_MS,
    max: overrides.max ?? env.AUTH_RATE_LIMIT_MAX_REQUESTS,
    message: 'Too many authentication attempts, please wait before retrying',
  });
