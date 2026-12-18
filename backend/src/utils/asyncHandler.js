import { HTTP_STATUS } from '../constants/http-status.js';
import { sendSuccess } from './response.js';

/**
 * Wrap an async Express route or middleware handler so rejected promises forward to next().
 * @param {Function} handler
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

/**
 * Bind a service boundary function to an Express handler returning standardized JSON envelopes.
 * @param {Function} serviceFn
 * @param {object} [options]
 * @param {number} [options.statusCode]
 * @param {string} [options.message]
 * @returns {import('express').RequestHandler}
 */
export const fromService = (
  serviceFn,
  { statusCode = HTTP_STATUS.OK, message = 'Request completed' } = {}
) =>
  asyncHandler(async (req, res) => {
    const context = {
      params: req.validated?.params ?? req.params,
      query: req.validated?.query ?? req.query,
      body: req.validated?.body ?? req.body,
      user: req.user ?? null,
    };
    const result = await serviceFn(context);
    return sendSuccess(res, {
      statusCode,
      message,
      data: result?.data ?? result ?? null,
      meta: result?.meta ?? null,
    });
  });
