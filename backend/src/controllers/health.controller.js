import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Return API liveness telemetry without claiming unimplemented database connectivity.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
export const getHealthStatus = (_req, res) => {
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Backend is running',
    data: {
      service: env.SERVICE_NAME,
      status: 'healthy',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    meta: null,
  });
};
