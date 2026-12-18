import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/AppError.js';
import { env } from './env.js';

/**
 * Helmet security header configuration tailored for a JSON REST API.
 */
export const helmetOptions = Object.freeze({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-site' },
  referrerPolicy: { policy: 'no-referrer' },
  frameguard: { action: 'deny' },
  hsts: env.isProduction
    ? { maxAge: 31536000, includeSubDomains: true, preload: true }
    : false,
});

/**
 * Standardized cookie options documented for future session-backed authentication.
 * @param {ReturnType<typeof import('./env.js').parseEnv>} [config]
 * @returns {import('express').CookieOptions}
 */
export const buildSessionCookieOptions = (config = env) => ({
  httpOnly: true,
  secure: config.isProduction || config.COOKIE_SECURE,
  sameSite: config.COOKIE_SAME_SITE,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
});

/**
 * Build a strict CORS allowlist configuration rejecting unauthorized browser origins.
 * @param {readonly string[]} [allowedOrigins]
 * @returns {import('cors').CorsOptions}
 */
export const buildCorsOptions = (allowedOrigins = env.corsOrigins) => {
  const allowSet = new Set(allowedOrigins);

  return {
    origin(origin, callback) {
      if (!origin || allowSet.has(origin)) {
        callback(null, true);
        return;
      }

      callback(
        new AppError('Origin is not allowed by CORS policy', HTTP_STATUS.FORBIDDEN, {
          code: ERROR_CODES.CORS_ORIGIN_DENIED,
        })
      );
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  };
};
