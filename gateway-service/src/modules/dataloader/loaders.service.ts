import { Injectable } from "@nestjs/common";
import type { User } from "@trash-streamers/contracts/dist/gen/ts/users";
import { UsersClientGrpc } from "../users/users.grpc";
import { createBatchLoader } from "./grpc-dataloader.factory";

@Injectable()
export class LoadersService {
  constructor(private readonly usersClient: UsersClientGrpc) {}

  public create() {
    return {
      users: createBatchLoader<User>(
        async (ids) => (await this.usersClient.call("getUsers", { ids })).users,
      ),
    };
  }
}

export type LoadersContext = ReturnType<LoadersService["create"]>;
