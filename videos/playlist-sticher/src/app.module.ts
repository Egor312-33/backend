import { Module } from "@nestjs/common";
import { PlaylistSticherModule } from "./modules/playlist-sticher/playlist-sticher.module";
import { RmqModule } from "./infrastructure/rmq/rmq.module";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { ConfigModule } from "@nestjs/config";
import { rmqEnv } from "./config";
import { StorageModule } from './infrastructure/storage/storage.module';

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
    PlaylistSticherModule,
    RmqModule,
    MessagingModule,
    StorageModule,
  ],
})
export class AppModule {}
