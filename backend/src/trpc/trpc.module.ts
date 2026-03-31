import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import * as trpcExpress from '@trpc/server/adapters/express';
import { appRouter } from './root';
import { createTRPCContext } from './trpc';

@Module({})
export class TrpcModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        trpcExpress.createExpressMiddleware({
          router: appRouter,
          createContext: createTRPCContext,
        }),
      )
      .forRoutes('/trpc');
  }
}
