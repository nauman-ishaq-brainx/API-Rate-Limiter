// src/common/rate-limit/fixed-window.strategy.ts
import { RateLimitStrategy } from './rate-limit.strategy';
import { Request } from 'express';

interface Record {
  count: number;
  windowStart: number;
}

export class FixedWindowStrategy implements RateLimitStrategy {
  private readonly WINDOW_SIZE: number; // in s
  private readonly MAX_REQUESTS: number;
  private records: Map<string, Record> = new Map();

  constructor(maxRequests: number, windowSize: number) {
    this.MAX_REQUESTS = maxRequests;
    this.WINDOW_SIZE = windowSize * 1000;
  }

  async isAllowed(key: string, req: Request): Promise<boolean> {
    const now = Date.now();
    const record = this.records.get(key);


    
      //if no record, create a new one
    if (!record) {
      this.records.set(key, { count: 1, windowStart: now });
      return true;
    }

    //if record exists, check if it's within the window size and if the count is less than the max requests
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
