import express from 'express';
import { env } from './config/env.js';
import { HTTP_STATUS } from './constants/http-status.js';
import { sendSuccess } from './utils/response.js';

/**
 * Create and configure the Express application instance cleanly for runtime and testing.
 * @param {object} [options]
 * @param {string} [options.bodyLimit]
 * @param {number} [options.trustProxy]
 * @returns {import('express').Express}
 */
export const createApp = (options = {}) => {
  const app = express();
  const bodyLimit = options.bodyLimit ?? env.BODY_LIMIT;
  const trustProxy = options.trustProxy ?? env.TRUST_PROXY;

  app.disable('x-powered-by');
  if (trustProxy > 0) {
    app.set('trust proxy', trustProxy);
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

  return app;
};
