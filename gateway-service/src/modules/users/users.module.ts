import { Module } from '@nestjs/common';
import { UsersResolver } from './users.resolver';
import { UsersClientGrpc } from './users.grpc';
import { GrpcModule } from '@trash-streamers/common';

@Module({
  imports: [
    GrpcModule.register(['USERS_PACKAGE'])
  ],
  providers: [UsersResolver, UsersClientGrpc],
  exports: [UsersClientGrpc]
})
export class UsersModule { }
