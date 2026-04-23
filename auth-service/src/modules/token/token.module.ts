import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { AllConfigs } from '@trash-streamers/common';
import { getJwtConfig } from '@/config/loader';
import { PassportModule } from "@nestjs/passport"

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AllConfigs>) => getJwtConfig(configService),
    })
  ],
  exports: [TokenService, JwtModule],
  providers: [TokenService],
})
export class TokenModule { }
