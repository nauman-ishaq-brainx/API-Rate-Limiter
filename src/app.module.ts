// src/app.module.ts
import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { RateLimitMiddleware, RATE_LIMIT_STRATEGY } from './common/middleware/rate-limit.middleware';
// import {  SlidingWindowStrategy } from './common/rate-limit/sliding-window.strategy';
import {  TokenBucketStrategy } from './common/rate-limit/token-bucket.strategy';
import {  LeakyBucketQueuedStrategy } from './common/rate-limit/leaky-bucket-queued.strategy';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: RATE_LIMIT_STRATEGY,
      useFactory: () => new LeakyBucketQueuedStrategy(4, 0.5),
    },
    RateLimitMiddleware,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply a constant fixed-window rate limiter globally
    consumer
      .apply(RateLimitMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
