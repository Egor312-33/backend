import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { UsersClientGrpc } from "./users.grpc";
import { UserModel } from "./models/user.model";
import { timestampToDate } from "@trash-streamers/common";
import { Authorized, Protected } from "src/shared/decorators";

@Resolver()
export class UsersResolver {
  public constructor(private readonly users: UsersClientGrpc) {}

  @Query(() => [UserModel], { name: "getUsers" })
  public async getUsers(@Args("ids", { type: () => [String] }) ids: string[]) {
    const response = await this.users.call("getUsers", {
      ids: ids,
    });

    return response.users.map((user) => ({
      ...user,
      createdAt: timestampToDate(user.createdAt),
      updatedAt: timestampToDate(user.updatedAt),
    }));
  }

  @Query(() => UserModel, { name: "getMe", nullable: true })
  public async getMe(@Args("id") id: string) {
    const response = await this.users.call("getMe", {
      id: id,
    });

    return response.user;
  }

  @Protected()
  @Mutation(() => Boolean)
  public async deleteAvatarProfile(
    @Authorized() user: UserModel,
    @Args("key") key: string,
  ) {
    const response = await this.users.call("deleteAvatarProfile", {
      userId: user.id,
      key: key,
    });

    return response.ok;
  }
}
