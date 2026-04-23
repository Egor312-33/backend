import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { grpcEnv, rmqEnv } from './config';
import { MediaModule } from './module/media/media.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { RmqModule } from './infrastructure/rmq/rmq.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        '.env'
      ],
      load: [
        grpcEnv,
        rmqEnv
      ]
    }),
    MediaModule,
    StorageModule,
    MessagingModule,
    RmqModule
    ],
})
export class AppModule { }
