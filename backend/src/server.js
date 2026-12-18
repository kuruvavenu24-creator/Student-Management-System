import { createApp } from './app.js';
import { env, getSafeEnvSummary } from './config/env.js';
import { logger } from './config/logger.js';

const app = createApp({ appLogger: logger });
const server = app.listen(env.PORT, env.HOST, () => {
  logger.info(
    { ...getSafeEnvSummary(env) },
    `${env.SERVICE_NAME} listening on http://${env.HOST}:${env.PORT}`
  );
});

let isShuttingDown = false;

/**
 * Gracefully close the HTTP server when receiving termination signals.
 * @param {string} signal
 */
const shutdown = (signal) => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  logger.info({ signal }, 'Closing HTTP server gracefully');

  const forceExitTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out; forcing process exit');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  server.close((error) => {
    clearTimeout(forceExitTimer);
    if (error) {
      logger.error({ err: error.message }, 'Error while closing HTTP server');
      process.exit(1);
    }
    logger.info('HTTP server closed cleanly');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error(
    { err: reason instanceof Error ? reason.message : String(reason) },
    'Unhandled Promise Rejection'
  );
  shutdown('unhandledRejection');
});
process.on('uncaughtException', (error) => {
  logger.error({ err: error.message }, 'Uncaught Exception');
  shutdown('uncaughtException');
});
