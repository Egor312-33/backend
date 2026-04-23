import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { databaseEnv, grpcEnv } from "./config/env";
import { rmqEnv } from "./config/env/rmq.env";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { UsersModule } from "./module/users/users.module";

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
          target: 'pino/file',
          options: {
            destination: '/var/log/services/users/users.log',
            mkdir: true
          }
        },
        messageKey: 'msg',
        customProps: () => ({
          service: 'users-service'
        })
      }
    }),
    UsersModule,
    PrismaModule,
    RmqModule,
    MessagingModule,
  ],
})
export class AppModule { }
