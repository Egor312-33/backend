import { Module } from "@nestjs/common";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { EncodingDirectorModule } from "./modules/encoding-director/encoding-director.module";
import { ConfigModule } from "@nestjs/config";
import { rmqEnv } from "./config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
      load: [rmqEnv],
    }),
    RmqModule,
    MessagingModule,
    EncodingDirectorModule,
  ],
})
export class AppModule {}
