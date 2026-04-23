import { Module } from '@nestjs/common';
import { AuthResolver } from './auth.resolver';
import { AuthClientGrpc } from './auth.grpc';
import { JwtStrategy } from 'src/shared/strategies/jwt.strategy';
import { GrpcModule } from '@trash-streamers/common';

@Module({
  imports: [
    GrpcModule.register(['AUTH_PACKAGE'])
  ],
  providers: [AuthResolver, AuthClientGrpc, JwtStrategy],
})
export class AuthModule { }
