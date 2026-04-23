import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { TokenModule } from '../token/token.module';
import { SessionModule } from '../session/session.module';

@Module({
  imports: [TokenModule, SessionModule],
  providers: [OtpService],
  exports: [OtpService]
})
export class OtpModule { }
