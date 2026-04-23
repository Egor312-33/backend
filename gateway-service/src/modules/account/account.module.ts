import { Module } from '@nestjs/common';
import { GrpcModule } from '@trash-streamers/common';
import { UserDataLoader } from '../dataloader/user.dataloader';
import { UsersClientGrpc } from '../users/users.grpc';
import { AccountClientGrpc } from './account.grpc';
import { AccountResolver } from './account.resolver';

@Module({
  imports: [
    GrpcModule.register(['ACCOUNT_PACKAGE', 'USERS_PACKAGE'])
  ],
  providers: [AccountResolver, AccountClientGrpc, UsersClientGrpc, UserDataLoader],
})
export class AccountModule { }
