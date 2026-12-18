import { createApp } from './app.js';
import { env, getSafeEnvSummary } from './config/env.js';

const app = createApp();
const server = app.listen(env.PORT, env.HOST, () => {
  console.log(
    `${env.SERVICE_NAME} listening on http://${env.HOST}:${env.PORT}`,
    getSafeEnvSummary(env)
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
  console.log(`Received ${signal}. Closing HTTP server gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out; forcing process exit.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  server.close((error) => {
    clearTimeout(forceExitTimer);
    if (error) {
      console.error('Error while closing HTTP server:', error.message);
      process.exit(1);
    }
    console.log('HTTP server closed cleanly.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason instanceof Error ? reason.message : reason);
  shutdown('unhandledRejection');
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error.message);
  shutdown('uncaughtException');
});
