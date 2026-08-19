import express from 'express';
import { pinoHttp } from 'pino-http';
import { randomUUID } from 'node:crypto';
import { logger } from './lib/logger.js';
import { healthRouter } from './routes/health.js';
import { errorHandler, notFound } from './middleware/error.js';

export function createApp() {
  const app = express();

  //logging middleware
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => {
        const header = req.headers['x-request-id'];
        return typeof header === 'string' ? header : randomUUID();
      },
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use(healthRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
