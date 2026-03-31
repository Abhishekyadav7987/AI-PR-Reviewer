import { MiddlewareConsumer, NestModule } from '@nestjs/common';
export declare class TrpcModule implements NestModule {
    configure(consumer: MiddlewareConsumer): void;
}
