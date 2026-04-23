import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";
import { createGrpcServer } from "./infrastructure/grpc/grpc.server";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [config.getOrThrow<string>("RMQ_URL")],
      queue: config.getOrThrow<string>("RMQ_QUEUE"),
      queueOptions: {
        durable: true,
      },
      noAck: false,
      prefetchCount: 1,
      persistent: true,
    },
  });

  createGrpcServer(app, config);

  await app.startAllMicroservices();
  await app.listen(9102);
}
bootstrap();
