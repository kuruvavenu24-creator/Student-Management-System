import express from 'express';
import { HTTP_STATUS } from './constants/http-status.js';
import { sendSuccess } from './utils/response.js';

/**
 * Create and configure the Express application instance cleanly for runtime and testing.
 * @param {object} [options]
 * @param {string} [options.bodyLimit]
 * @returns {import('express').Express}
 */
export const createApp = (options = {}) => {
  const app = express();
  const bodyLimit = options.bodyLimit ?? '100kb';

  app.disable('x-powered-by');
  app.use(express.json({ limit: bodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: bodyLimit }));

  app.get('/', (_req, res) => {
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.OK,
      message: 'Student Management System API service initialized',
      data: {
        service: 'Student Management System API',
        status: 'running',
      },
      meta: null,
    });
  });

  return app;
};
