import { env } from '../config/env.js';
import { buildSessionCookieOptions } from '../config/security.js';
import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Return documented authentication session/cookie architecture settings
 * prepared for future MySQL-backed user lookup and credential verification.
 * @returns {Readonly<object>}
 */
export const getAuthArchitectureSpec = () =>
  Object.freeze({
    strategy: 'common-login-server-role-resolution',
    cookieName: env.COOKIE_NAME,
    cookieOptions: buildSessionCookieOptions(env),
    issuer: env.TOKEN_ISSUER,
    audience: env.TOKEN_AUDIENCE,
    databaseIntegrated: false,
  });

/**
 * Authentication domain service boundary awaiting MySQL user store integration.
 * Never maintains hardcoded accounts or fake tokens.
 */
export const authService = createPendingServiceBoundary('authService', [
  'login',
  'logout',
  'getCurrentUser',
  'changePassword',
]);
