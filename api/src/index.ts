import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { pool } from './lib/db.js';
import { redis } from './lib/redis.js';

const app = createApp();
const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV });
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'shutting down');

  server.close(async () => {
    try {
      await pool.end();
      redis.disconnect();
      logger.info('shutdown complete');
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'error during shutdown');
      process.exit(1);
    }
  });

  // if in-flight reqs never finish ,do not hang forever
  setTimeout(() => {
    logger.error('forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

// ANy Rejected Promise nobody caught . The app is
// in an unknown state - log it and go down cleanly

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'unhandled rejection');
  void shutdown('unhandledRejection');
});

//A synchronous throw escaped everything
// Dont attempt shutdown , the process may be corroupt

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'uncaught exception');
});
