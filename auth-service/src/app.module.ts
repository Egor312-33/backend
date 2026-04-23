import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { OtpModule } from './modules/otp/otp.module';
import { ConfigModule } from '@nestjs/config';
import { databaseEnv, grpcEnv, jwtEnv, redisEnv, rmqEnv } from './config/env';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { TokenModule } from './modules/token/token.module';
import { SessionModule } from './modules/session/session.module';
import { ObservabilityModule } from './observability/observability.module';
import { AccountModule } from './modules/account/account.module';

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
        databaseEnv,
        grpcEnv,
        redisEnv,
        jwtEnv,
        rmqEnv
      ]
    }),
    AuthModule,
    PrismaModule,
    RedisModule,
    ObservabilityModule,
    OtpModule,
    MessagingModule,
    TokenModule,
    SessionModule,
    AccountModule],
})
export class AppModule { }
