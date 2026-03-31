import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  
  // Connect RabbitMQ microservice so consumers work
  app.connectMicroservice({
    transport: 5, // Transport.RMQ
    options: {
      urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
      queue: 'reviewer_queue',
      queueOptions: {
        durable: true,
      },
    },
  });

  await app.startAllMicroservices();
  
  app.enableCors();
  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
