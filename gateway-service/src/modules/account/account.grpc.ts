import { Injectable } from '@nestjs/common'
import type { ClientGrpc } from '@nestjs/microservices'
import { InjectGrpcClient } from '@trash-streamers/common';
import type { AccountServiceClient, } from '@trash-streamers/contracts/dist/gen/ts/account'
import { AbstractGrpcClient } from 'src/shared/grpc';

@Injectable()
export class AccountClientGrpc extends AbstractGrpcClient<AccountServiceClient> {
    public constructor(
        @InjectGrpcClient('ACCOUNT_PACKAGE') client: ClientGrpc) {
        super(client, 'AccountService')
    }
}
