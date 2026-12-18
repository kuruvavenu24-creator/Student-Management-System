/**
 * Wrap an async Express route or middleware handler so rejected promises forward to next().
 * @param {Function} handler
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
