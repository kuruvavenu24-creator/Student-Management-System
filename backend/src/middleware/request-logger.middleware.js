import { randomUUID } from 'node:crypto';
import { logger as defaultLogger } from '../config/logger.js';

const SAFE_REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Create centralized request correlation and completion logging middleware.
 * Avoids logging request bodies or query strings that could contain sensitive user inputs.
 * @param {import('pino').Logger} [log]
 * @returns {import('express').RequestHandler}
 */
export const createRequestLogger = (log = defaultLogger) => (req, res, next) => {
  const incomingId = req.get('x-request-id');
  const requestId =
    typeof incomingId === 'string' && SAFE_REQUEST_ID_PATTERN.test(incomingId)
      ? incomingId
      : randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const pathname = (req.originalUrl || req.url || '').split('?')[0];
    const logPayload = {
      requestId,
      method: req.method,
      path: pathname,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };

    if (res.statusCode >= 500) {
      log.error(logPayload, 'HTTP request failed');
    } else if (res.statusCode >= 400) {
      log.warn(logPayload, 'HTTP request completed with client error');
    } else {
      log.info(logPayload, 'HTTP request completed');
    }
  });

  next();
};

export const requestLogger = createRequestLogger();
