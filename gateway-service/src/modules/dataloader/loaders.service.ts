import { Injectable } from "@nestjs/common";
import type { User } from "@trash-streamers/contracts/dist/gen/ts/users";
import { UsersClientGrpc } from "../users/users.grpc";
import { createBatchLoader } from "./grpc-dataloader.factory";
import {
  TargetType,
  type TargetVotes,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { EngagementClientGrpc } from "../engagement/engagement.grpc";

@Injectable()
export class LoadersService {
  constructor(
    private readonly usersClient: UsersClientGrpc,
    private readonly engagementClient: EngagementClientGrpc,
  ) {}

  public create() {
    const votesByViewer = new Map<
      string,
      ReturnType<typeof this.createCommentVotes>
    >();

    return {
      users: createBatchLoader<User>(
        async (ids) =>
          (await this.usersClient.call("getUsers", { ids })).users ?? [],
        (user) => user.id,
      ),
      commentVotes: (userId?: string) => {
        const key = userId ?? "";
        let loader = votesByViewer.get(key);
        if (!loader) {
          loader = this.createCommentVotes(userId);
          votesByViewer.set(key, loader);
        }
        return loader;
      },
    };
  }

  private createCommentVotes(userId?: string) {
    return createBatchLoader<TargetVotes>(
      async (ids) =>
        (
          await this.engagementClient.call("batchGetVotes", {
            targetType: TargetType.TARGET_TYPE_COMMENT,
            targetIds: ids,
            userId,
          })
        ).items ?? [],
      (item) => item.targetId,
    );
  }
}

export type LoadersContext = ReturnType<LoadersService["create"]>;
