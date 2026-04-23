import { Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";
import { UsersClientGrpc } from "../users/users.grpc";
import { UserModel } from "../users/models/user.model";
import { timestampToDate } from "@trash-streamers/common";

@Injectable({ scope: Scope.REQUEST })
export class UserDataLoader {
  constructor(private readonly usersClient: UsersClientGrpc) {}

  public readonly batchUsers = new DataLoader<string, UserModel | null>(
    async (userIds: string[]) => {
      const response = await this.usersClient.call("getUsers", {
        ids: userIds,
      });

      console.log("response", response);
      const users = response.users || [];
      const userMap = new Map<string, UserModel>(
        users.map((user) => [
          user.id,
          {
            ...user,
            createdAt: timestampToDate(user.createdAt),
            updatedAt: timestampToDate(user.updatedAt),
          } as UserModel,
        ]),
      );

      console.log("userMap", userMap);
      return userIds.map((id) => userMap.get(id) || null);
    },
  );
}
