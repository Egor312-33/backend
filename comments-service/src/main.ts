import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { createGrpcServer } from './infrastructure/grpc/grpc.server';
import '@trash-streamers/contracts/dist/gen/ts/comments';
import { StandardSchemaValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [config.getOrThrow<string>('RMQ_URL')],
      queue: 'comments.write',
      exchange: 'comments.events',
      exchangeType: 'topic',
      wildcards: true,
      queueOptions: {
        durable: true,
      },
      noAck: false,
      prefetchCount: 1,
      persistent: true,
    },
  });

  createGrpcServer(app, config);

  app.useGlobalPipes(new StandardSchemaValidationPipe());
  await app.startAllMicroservices();
  await app.listen(9107);
}
bootstrap();
