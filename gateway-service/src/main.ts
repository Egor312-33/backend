import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import cookieParser from "cookie-parser";
import { graphqlUploadExpress } from "graphql-upload-ts";
import { AppModule } from "./core/app.module";
import "./observability/tracing";
import { GrpcExceptionFilter } from "./shared/filters";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const logger = new Logger();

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

  app.use(cookieParser(config.getOrThrow("COOKIES_SECRET")));
  app.enableCors({
    origin: config.getOrThrow<string>("HTTP_CORS").split(","),
    credentials: true,
  });
  app.useGlobalFilters(new GrpcExceptionFilter());
  app.use(config.get("GRAPHQL_PREFIX"), graphqlUploadExpress({ maxFiles: 10 }));
  const port = config.getOrThrow<number>("HTTP_PORT");
  const host = config.getOrThrow<string>("HTTP_HOST");

  await app.startAllMicroservices();
  await app.listen(port);
  logger.log(`🚀 Gateway started: ${host}`);
}
bootstrap();
