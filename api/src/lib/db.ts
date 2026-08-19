import pg from 'pg';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected error on the idle postgres client');
});

export async function pingDb(): Promise<boolean> {
  try {
    const res = await pool.query('select 1 as ok');
    return res.rows[0]?.ok === 1;
  } catch (err) {
    logger.error({ err }, 'postgres ping failed');
    return false;
  }
}
