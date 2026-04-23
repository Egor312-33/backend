import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { MailModule } from "./infrastructure/mail/mail.module";
import { ObservabilityModule } from "./observability/observability.module";
import { NotificationsUsersModule } from "./modules/notifications-users/notifications-users.module";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import configuration from "./config/configuration";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
      expandVariables: true,
    }),
    RmqModule,
    ObservabilityModule,
    NotificationsModule,
    MailModule,
    NotificationsUsersModule,
    PrismaModule,
  ],
})
export class AppModule {}
