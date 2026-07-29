import { Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";
import { UsersClientGrpc } from "../users/users.grpc";
import type { User } from "@trash-streamers/contracts/dist/gen/ts/users";
import { createGrpcDataLoader } from "./grpc-dataloader.factory";

@Injectable({ scope: Scope.REQUEST })
export class UserDataLoader {
  public readonly batch: DataLoader<string, User | null>;

  constructor(private readonly usersClient: UsersClientGrpc) {
    this.batch = createGrpcDataLoader<User>(usersClient, "getUsers", "users");
  }
}
