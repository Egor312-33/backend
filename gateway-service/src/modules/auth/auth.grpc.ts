import { Injectable } from '@nestjs/common'
import type { ClientGrpc } from '@nestjs/microservices'
import { InjectGrpcClient } from '@trash-streamers/common';
import type { AuthServiceClient, } from '@trash-streamers/contracts/dist/gen/ts/auth'
import { AbstractGrpcClient } from 'src/shared/grpc';

@Injectable()
export class AuthClientGrpc extends AbstractGrpcClient<AuthServiceClient> {
    public constructor(
        @InjectGrpcClient('AUTH_PACKAGE') client: ClientGrpc) {
        super(client, 'AuthService')
    }
}
