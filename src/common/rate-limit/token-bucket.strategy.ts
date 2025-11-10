// src/common/rate-limit/token-bucket.strategy.ts
import { RateLimitStrategy } from './rate-limit.strategy';
import { Request } from 'express';

interface Bucket {
  tokens: number;
  lastRefill: number;
}

export class TokenBucketStrategy implements RateLimitStrategy {
  private readonly CAPACITY: number;       // max tokens in bucket
  private readonly REFILL_RATE: number;    // tokens per ms
  private buckets: Map<string, Bucket> = new Map();

  constructor(capacity: number, refillTokensPerSecond: number) {
    this.CAPACITY = capacity;
    this.REFILL_RATE = refillTokensPerSecond / 1000; // convert/sec to ms
  }

  async isAllowed(key: string, req: Request): Promise<boolean> {
    const now = Date.now();
    let bucket = this.buckets.get(key);

    if (!bucket) {
      bucket = { tokens: this.CAPACITY, lastRefill: now };
      this.buckets.set(key, bucket);
    }

    // Refill tokens based on elapsed time
    const elapsed = now - bucket.lastRefill;
    const tokensToAdd = elapsed * this.REFILL_RATE;
    bucket.tokens = Math.min(bucket.tokens + tokensToAdd, this.CAPACITY);
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1; // consume a token
      return true;
    } else {
      return false; // no tokens left → rate limit
    }
  }
}
