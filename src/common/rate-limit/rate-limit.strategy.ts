// src/common/rate-limit/rate-limit.strategy.ts
import { Request } from 'express';

export interface RateLimitStrategy {
  isAllowed(key: string, req: Request): Promise<boolean>;
}
