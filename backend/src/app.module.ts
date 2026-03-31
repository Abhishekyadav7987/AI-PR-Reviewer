import { Module } from '@nestjs/common';
import { TrpcModule } from './trpc/trpc.module';
import { PrismaModule } from './prisma/prisma.module';
import { WebhookModule } from './webhook/webhook.module';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [
    PrismaModule,
    TrpcModule,
    WebhookModule,
    ReviewModule,
  ],
})
export class AppModule {}
