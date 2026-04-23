import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { OtpModule } from '../otp/otp.module';
import { PassportModule } from "@nestjs/passport"
import { MessagingModule } from '@/infrastructure/messaging/messaging.module';
import { TokenModule } from '../token/token.module';
import { SessionModule } from '../session/session.module';

@Module({
  imports: [
    OtpModule,
    PassportModule,
    MessagingModule,
    TokenModule,
    SessionModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository],
})
export class AuthModule { }
