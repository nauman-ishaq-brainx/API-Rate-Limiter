// src/common/rate-limit/fixed-window.strategy.ts
import { RateLimitStrategy } from './rate-limit.strategy';
import { Request } from 'express';

interface Record {
  count: number;
  windowStart: number;
}

export class FixedWindowStrategy implements RateLimitStrategy {
  private readonly WINDOW_SIZE: number; // in ms
  private readonly MAX_REQUESTS: number;
  private records: Map<string, Record> = new Map();

  constructor(maxRequests: number, windowSize: number) {
    this.MAX_REQUESTS = maxRequests;
    this.WINDOW_SIZE = windowSize;
  }

  async isAllowed(key: string, req: Request): Promise<boolean> {
    const now = Date.now();
    const record = this.records.get(key);

    if (!record) {
      this.records.set(key, { count: 1, windowStart: now });
      return true;
    }

    if (now - record.windowStart < this.WINDOW_SIZE) {
      if (record.count >= this.MAX_REQUESTS) return false;
      record.count += 1;
      return true;
    } else {
      this.records.set(key, { count: 1, windowStart: now });
      return true;
    }
  }
}
