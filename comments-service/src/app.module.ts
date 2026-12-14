import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { databaseEnv, grpcEnv, rmqEnv } from './config';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { CommentsModule } from './modules/comments/comments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        '.env',
      ],
      load: [databaseEnv, grpcEnv, rmqEnv],
    }),
    CommentsModule,
    PrismaModule,
  ],
})
export class AppModule {}
