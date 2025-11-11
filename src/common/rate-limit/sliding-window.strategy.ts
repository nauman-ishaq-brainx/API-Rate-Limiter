// src/common/rate-limit/sliding-window.strategy.ts
import { RateLimitStrategy } from './rate-limit.strategy';
import { Request } from 'express';

export class SlidingWindowStrategy implements RateLimitStrategy {
  private readonly WINDOW_SIZE: number; // in ms
  private readonly MAX_REQUESTS: number;
  private records: Map<string, number[]> = new Map(); // timestamps

  constructor(maxRequests: number, windowSize: number) {
    this.MAX_REQUESTS = maxRequests;
    this.WINDOW_SIZE = windowSize * 1000;
  }

  async isAllowed(key: string, req: Request): Promise<boolean> {
    const now = Date.now();
    if (!this.records.has(key)) this.records.set(key, []);
    const timestamps = this.records.get(key)!;

    // Remove old timestamps
    while (timestamps.length && now - timestamps[0] > this.WINDOW_SIZE) {
      timestamps.shift();
    }
    

    if (timestamps.length >= this.MAX_REQUESTS) return false;

    timestamps.push(now);
    return true;
  }
}
