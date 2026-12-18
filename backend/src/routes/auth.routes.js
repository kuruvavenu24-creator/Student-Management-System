import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { createAuthRateLimiter } from '../middleware/rate-limit.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { changePasswordBodySchema, loginBodySchema } from '../validators/auth.validator.js';

/**
 * Build common authentication router mounted at /api/v1/auth.
 * Single unified login endpoint serves ADMIN, FACULTY, and STUDENT accounts equally.
 * @param {object} [options]
 * @param {object | false} [options.authRateLimit]
 * @returns {import('express').Router}
 */
export const createAuthRouter = (options = {}) => {
  const router = Router();
  const authLimiter =
    options.authRateLimit === false
      ? (_req, _res, next) => next()
      : createAuthRateLimiter(options.authRateLimit);

  router.post(
    '/login',
    authLimiter,
    validateRequest({ body: loginBodySchema }),
    authController.login
  );

  router.post('/logout', authController.logout);
  router.get('/me', authController.getCurrentUser);

  router.post(
    '/change-password',
    authLimiter,
    validateRequest({ body: changePasswordBodySchema }),
    authController.changePassword
  );

  return router;
};

export default createAuthRouter;
