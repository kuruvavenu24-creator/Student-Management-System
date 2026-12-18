import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { buildCorsOptions, helmetOptions } from './config/security.js';
import { HTTP_STATUS } from './constants/http-status.js';
import { createErrorHandler } from './middleware/error.middleware.js';
import { notFoundHandler } from './middleware/not-found.middleware.js';
import { createApiRateLimiter } from './middleware/rate-limit.middleware.js';
import { createRequestLogger } from './middleware/request-logger.middleware.js';
import { createV1Router } from './routes/index.routes.js';
import { sendSuccess } from './utils/response.js';

/**
 * Create and configure the Express application instance cleanly for runtime and testing.
 * @param {object} [options]
 * @param {string} [options.bodyLimit]
 * @param {number} [options.trustProxy]
 * @param {readonly string[]} [options.corsOrigins]
 * @param {object | false} [options.rateLimit]
 * @param {boolean} [options.isProduction]
 * @param {(app: import('express').Express) => void} [options.mountExtraRoutes]
 * @param {import('pino').Logger} [options.appLogger]
 * @returns {import('express').Express}
 */
export const createApp = (options = {}) => {
  const app = express();
  const bodyLimit = options.bodyLimit ?? env.BODY_LIMIT;
  const trustProxy = options.trustProxy ?? env.TRUST_PROXY;
  const corsOrigins = options.corsOrigins ?? env.corsOrigins;
  const isProduction = options.isProduction ?? env.isProduction;
  const appLogger = options.appLogger ?? logger;

  app.disable('x-powered-by');
  if (trustProxy > 0) {
    app.set('trust proxy', trustProxy);
  }

  app.use(helmet(helmetOptions));
  app.use(createRequestLogger(appLogger));
  app.use(cors(buildCorsOptions(corsOrigins)));

  if (options.rateLimit !== false) {
    app.use(createApiRateLimiter(options.rateLimit));
  }

  app.use(express.json({ limit: bodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: bodyLimit }));

  app.get('/', (_req, res) => {
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.OK,
      message: `${env.SERVICE_NAME} initialized`,
      data: {
        service: env.SERVICE_NAME,
        status: 'running',
        apiPrefix: env.API_PREFIX,
        databaseEnabled: env.DATABASE_ENABLED,
      },
      meta: null,
    });
  });

  app.use(env.API_PREFIX, createV1Router(options));

  if (typeof options.mountExtraRoutes === 'function') {
    options.mountExtraRoutes(app);
  }

  app.use(notFoundHandler);
  app.use(createErrorHandler({ appLogger, isProduction }));

  return app;
};
