import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/AppError.js';

/**
 * Forward unmatched routes to the centralized error handler as 404 AppError instances.
 * @param {import('express').Request} req
 * @param {import('express').Response} _res
 * @param {import('express').NextFunction} next
 */
export const notFoundHandler = (req, _res, next) => {
  const pathname = (req.originalUrl || req.url || '/').split('?')[0];
  next(
    new AppError(`Route ${req.method} ${pathname} was not found`, HTTP_STATUS.NOT_FOUND, {
      code: ERROR_CODES.NOT_FOUND,
      errors: [],
    })
  );
};
