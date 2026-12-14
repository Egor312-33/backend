import { ApolloDriver } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { LoggerModule } from "nestjs-pino";
import { AccountModule } from "src/modules/account/account.module";
import { AuthModule } from "src/modules/auth/auth.module";
import { CategoryModule } from "src/modules/category/category.module";
import { CommentsModule } from "src/modules/comments/comments.module";
import { SystemChatsModule } from "src/modules/chats/system-chats/system-chats.module";
import { EngagementModule } from "src/modules/engagement/engagement.module";
import { MediaModule } from "src/modules/media/media.module";
import { UsersModule } from "src/modules/users/users.module";
import { VideoModule } from "src/modules/video/video.module";
import { ObservabilityModule } from "src/observability/observability.module";
import { getGraphQLConfig } from "./config/graphql.config";
import { RmqModule } from "./rmq/rmq.module";
import { DateScalar } from "src/shared/scalars/date.scalar";
import { LoadersService } from "src/modules/dataloader/loaders.service";
import { DataLoaderModule } from "src/modules/dataloader/dataloader.module";
import { MessagingModule } from "src/core/messaging/messaging.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
    }),
    GraphQLModule.forRootAsync({
      driver: ApolloDriver,
      imports: [ConfigModule, JwtModule.register({}), DataLoaderModule],
      inject: [ConfigService, JwtService, LoadersService],
      useFactory: (
        configService: ConfigService,
        jwtService: JwtService,
        loadersService: LoadersService,
      ) => getGraphQLConfig(configService, jwtService, loadersService),
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL,
        transport: {
          target: "pino/file",
          options: {
            destination: "/var/log/services/gateway/gateway.log",
            frequency: "daily",
            mkdir: true,
            limit: { count: 1 },
          },
        },
        messageKey: "msg",
        customProps: (req) => ({
          service: "gateway-service",
          srcip: req.headers["x-forwarded-for"] || req.socket?.remoteAddress,
        }),
      },
    }),
    ObservabilityModule,
    AuthModule,
    AccountModule,
    UsersModule,
    MediaModule,
    VideoModule,
    CategoryModule,
    RmqModule,
    SystemChatsModule,
    EngagementModule,
    CommentsModule,
    MessagingModule,
  ],
  providers: [DateScalar],
})
export class AppModule {}
