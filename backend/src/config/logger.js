import pino from 'pino';
import { env } from './env.js';

/**
 * Create a structured Pino logger with strict redaction of sensitive credentials and headers.
 * @param {string} [level]
 * @returns {import('pino').Logger}
 */
export const createLogger = (level = env.LOG_LEVEL) =>
  pino({
    level,
    base: {
      service: env.SERVICE_NAME,
      env: env.NODE_ENV,
    },
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'headers.authorization',
        'headers.cookie',
        'password',
        '*.password',
        'currentPassword',
        '*.currentPassword',
        'newPassword',
        '*.newPassword',
        'confirmPassword',
        '*.confirmPassword',
        'token',
        '*.token',
        'secret',
        '*.secret',
      ],
      censor: '[REDACTED]',
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  });

export const logger = createLogger();
