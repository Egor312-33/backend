import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";
import { createGrpcServer } from "./infrastructure/grpc/gprc.server";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);

  createGrpcServer(app, config);

  await app.startAllMicroservices();
  await app.listen(9110);
}
bootstrap();
