import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { pingRedis } from '../lib/redis.js';
import { pingDb } from '../lib/db.js';

export const healthRouter = Router();

//liveness probe
healthRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

//readiness probe
healthRouter.get(
  '/health/ready',
  asyncHandler(async (_req, res) => {
    const [db, cache] = await Promise.all([pingDb(), pingRedis()]);
    const healthy = db && cache;
    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      checks: {
        postgres: db ? 'up' : 'down',
        redis: cache ? 'up' : 'down',
      },
    });
  }),
);
