import { Module } from "@nestjs/common";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { EncoderModule } from "./modules/encoder/encoder.module";
import { redisEnv, rmqEnv } from "./config";
import { ConfigModule } from "@nestjs/config";
import { RedisModule } from "./infrastructure/redis/redis.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
      load: [rmqEnv, redisEnv],
    }),
    RmqModule,
    MessagingModule,
    EncoderModule,
    RedisModule,
  ],
})
export class AppModule {}
