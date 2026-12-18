import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { VALID_ROLE_SET } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';

/**
 * Restrict route access to authenticated users holding one of the permitted server-resolved roles.
 * Rejects unauthenticated contexts (401) and unrecognized or disallowed roles (403).
 * Never reads roles from request body, query parameters, or client headers.
 * @param {...string} allowedRoles
 * @returns {import('express').RequestHandler}
 */
export const authorizeRoles = (...allowedRoles) => {
  if (allowedRoles.length === 0) {
    throw new TypeError('authorizeRoles requires at least one allowed role');
  }

  for (const role of allowedRoles) {
    if (!VALID_ROLE_SET.has(role)) {
      throw new TypeError(`Invalid role "${role}" supplied to authorizeRoles`);
    }
  }

  const permittedSet = new Set(allowedRoles);

  return (req, _res, next) => {
    if (!req.user || typeof req.user !== 'object') {
      next(
        new AppError('Authentication required before role authorization', HTTP_STATUS.UNAUTHORIZED, {
          code: ERROR_CODES.UNAUTHORIZED,
        })
      );
      return;
    }

    const userRole = typeof req.user.role === 'string' ? req.user.role : '';
    if (!VALID_ROLE_SET.has(userRole) || !permittedSet.has(userRole)) {
      next(
        new AppError('You do not have permission to access this resource', HTTP_STATUS.FORBIDDEN, {
          code: ERROR_CODES.FORBIDDEN,
        })
      );
      return;
    }

    next();
  };
};
