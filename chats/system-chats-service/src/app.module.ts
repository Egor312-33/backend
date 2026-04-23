import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { databaseEnv, grpcEnv, rmqEnv } from "./config";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { SystemChatsModule } from "./modules/system-chats/system-chats.module";
import { VaultEncryptionModule } from "./modules/system-chats/vault-encryption/vault-encryption.module";
import { ObservabilityModule } from "./observability/observability.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
      load: [databaseEnv, grpcEnv, rmqEnv],
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL,
        transport: {
          target: "pino/file",
          options: {
            destination: "/var/log/services/gateway/gateway.log",
            mkdir: true,
          },
        },
        messageKey: "msg",
        customProps: () => ({
          service: "gateway-service",
        }),
      },
    }),
    PrismaModule,
    SystemChatsModule,
    ObservabilityModule,
    RmqModule,
    VaultEncryptionModule,
    MessagingModule,
  ],
})
export class AppModule { }
