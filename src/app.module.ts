// // src/app.module.ts
// import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
// import { RateLimitMiddleware, RATE_LIMIT_STRATEGY } from './common/middleware/rate-limit.middleware';
//   import {  LeakyBucketQueuedStrategy } from './common/rate-limit/leaky-bucket-queued.strategy';
//   import { SlidingWindowStrategy } from './common/rate-limit/sliding-window.strategy';
// import {  TokenBucketStrategy } from './common/rate-limit/token-bucket.strategy';
// import { FixedWindowStrategy } from './common/rate-limit/fixed-window.strategy';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';

// @Module({
//   imports: [],
//   controllers: [AppController],
//   providers: [
//     AppService,
//     {
//       provide: RATE_LIMIT_STRATEGY,
//       useFactory: () => new LeakyBucketQueuedStrategy(5, 2),
//     },
//     RateLimitMiddleware,
//   ],
// })
// export class AppModule {
//   configure(consumer: MiddlewareConsumer) {
//     consumer
//       .apply(RateLimitMiddleware)
//       .forRoutes({ path: '*', method: RequestMethod.ALL });
//   }
// }



















import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 10000,      // 60 seconds in milliseconds
          limit: 10,       // max requests per ttl
        },
      ],
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
