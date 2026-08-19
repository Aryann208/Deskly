import type { Request, Response, NextFunction, RequestHandler } from 'express';

export const asyncHandler =
  (fn: RequestHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Required in express 4 to forward rejected promises to
// error handling middleware but since we are on Express 5
// it's already handled , no longer required but good to have
