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
