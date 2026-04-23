import { Module } from '@nestjs/common';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { RmqModule } from './infrastructure/rmq/rmq.module';
import { DownloaderModule } from './modules/downloader/downloader.module';
import { rmqEnv } from './config';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        '.env',
      ],
      load: [rmqEnv],
    }),
    MessagingModule,
    RmqModule,
    DownloaderModule,
  ],
})
export class AppModule {}
