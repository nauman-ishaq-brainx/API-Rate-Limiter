// src/common/rate-limit/leaky-bucket-queued.strategy.ts
import { RateLimitStrategy } from './rate-limit.strategy';
import { Request, Response } from 'express';

interface Bucket {
  queue: Array<{ resolve: Function; reject: Function }>;
  lastProcessTime: number;
}

export class LeakyBucketQueuedStrategy implements RateLimitStrategy {
  private readonly CAPACITY: number;
  private readonly LEAK_INTERVAL: number; // ms between processing requests
  private buckets: Map<string, Bucket> = new Map();

  constructor(capacity: number, leakPerSecond: number) {
    this.CAPACITY = capacity;
    this.LEAK_INTERVAL = 1000 / leakPerSecond; // convert to ms per request
  }

  async isAllowed(key: string, req: Request): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let bucket = this.buckets.get(key);

      if (!bucket) {
        bucket = { queue: [], lastProcessTime: Date.now() };
        this.buckets.set(key, bucket);
      }

      if (bucket.queue.length >= this.CAPACITY) {
        return reject(false); // overflow → reject
      }

      // Add request to queue
      bucket.queue.push({ resolve, reject });

      // Schedule processing if not already scheduled
      this.processQueue(bucket);
    });
  }

  private processQueue(bucket: Bucket) {
    if (bucket.queue.length === 0) return;

    const now = Date.now();
    const elapsed = now - bucket.lastProcessTime;

    if (elapsed >= this.LEAK_INTERVAL) {
      const item = bucket.queue.shift();
      if (item) item.resolve(true);
      bucket.lastProcessTime = now;
    }

    // Schedule next processing
    setTimeout(() => this.processQueue(bucket), this.LEAK_INTERVAL);
  }
}
