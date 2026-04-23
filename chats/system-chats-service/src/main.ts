import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { AppModule } from "./app.module";
import { vaultSecretsLoader } from "./config";
import { createGrpcServer } from "./infrastructure/grpc/grpc.server";
import "./observability/tracing";

async function bootstrap() {
	await vaultSecretsLoader();
	const app = await NestFactory.create(AppModule);

	const config = app.get(ConfigService);

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.RMQ,
		options: {
			urls: [config.getOrThrow<string>('RMQ_URL')],
			queue: config.getOrThrow<string>('RMQ_QUEUE'),
			queueOptions: {
				durable: true
			},
			noAck: false,
			prefetchCount: 1,
			persistent: true
		}
	})
	await createGrpcServer(app, config);

	await app.startAllMicroservices();

	await app.listen(9112);
}

bootstrap();
