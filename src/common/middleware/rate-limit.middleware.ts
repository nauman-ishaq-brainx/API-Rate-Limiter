// src/common/middleware/rate-limit.middleware.ts
import { Injectable, NestMiddleware, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import type { RateLimitStrategy } from '../rate-limit/rate-limit.strategy';

export const RATE_LIMIT_STRATEGY = 'RATE_LIMIT_STRATEGY';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(@Inject(RATE_LIMIT_STRATEGY) private strategy: RateLimitStrategy) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const key = req.ip ?? 'unknown'; // could be API key or user ID
    const allowed = await this.strategy.isAllowed(key, req);

    if (!allowed) {
      throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    next();
  }
}
