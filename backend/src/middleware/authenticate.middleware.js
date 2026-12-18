import { env } from '../config/env.js';
import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/AppError.js';

const parseCookieHeader = (cookieHeader, cookieName) => {
  if (typeof cookieHeader !== 'string' || !cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rawValueParts] = part.trim().split('=');
    if (rawKey === cookieName && rawValueParts.length > 0) {
      return decodeURIComponent(rawValueParts.join('='));
    }
  }

  return null;
};

/**
 * Extract an authentication credential strictly from Authorization Bearer header or session cookie.
 * Never reads client-supplied user/role identity from request bodies or custom identity headers.
 * @param {import('express').Request} req
 * @param {string} [cookieName]
 * @returns {string | null}
 */
export const extractAuthCredential = (req, cookieName = env.COOKIE_NAME) => {
  const authHeader = req.get('authorization');
  if (typeof authHeader === 'string' && authHeader.trim()) {
    const [scheme, token] = authHeader.trim().split(/\s+/);
    if (scheme?.toLowerCase() === 'bearer' && token) {
      return token;
    }
    return null;
  }

  return parseCookieHeader(req.get('cookie'), cookieName);
};

/**
 * Create an authentication middleware failing closed until a real session/token verifier exists.
 * @param {object} [options]
 * @param {(token: string, req: import('express').Request) => Promise<object | null> | object | null} [options.sessionResolver]
 * @param {string} [options.cookieName]
 * @returns {import('express').RequestHandler}
 */
export const createAuthenticateUser = ({
  sessionResolver = null,
  cookieName = env.COOKIE_NAME,
} = {}) => async (req, _res, next) => {
  const credential = extractAuthCredential(req, cookieName);

  if (!credential) {
    next(
      new AppError('Authentication credentials are required', HTTP_STATUS.UNAUTHORIZED, {
        code: ERROR_CODES.UNAUTHORIZED,
      })
    );
    return;
  }

  if (typeof sessionResolver !== 'function') {
    next(
      new AppError(
        'Authentication verification is unavailable until user session storage is integrated',
        HTTP_STATUS.UNAUTHORIZED,
        { code: ERROR_CODES.UNAUTHORIZED }
      )
    );
    return;
  }

  try {
    const verifiedUser = await sessionResolver(credential, req);
    if (!verifiedUser || typeof verifiedUser !== 'object' || !verifiedUser.id || !verifiedUser.role) {
      next(
        new AppError('Invalid or expired authentication credentials', HTTP_STATUS.UNAUTHORIZED, {
          code: ERROR_CODES.UNAUTHORIZED,
        })
      );
      return;
    }

    req.user = Object.freeze({ ...verifiedUser });
    next();
  } catch (error) {
    next(error);
  }
};

export const authenticateUser = createAuthenticateUser();
