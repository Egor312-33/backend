import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { UsersServiceClient } from "@trash-streamers/contracts/dist/gen/ts/users";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class UsersClientGrpc extends AbstractGrpcClient<UsersServiceClient> {
  constructor(@InjectGrpcClient("USERS_PACKAGE") client: ClientGrpc) {
    super(client, "UsersService");
  }
}
