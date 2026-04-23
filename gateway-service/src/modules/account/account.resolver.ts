import { NotFoundException } from "@nestjs/common";
import { Args, Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";
import { timestampToDate } from "@trash-streamers/common";
import { Authorized, Protected } from "src/shared/decorators";
import { UserDataLoader } from "../dataloader/user.dataloader";
import { UserModel } from "../users/models/user.model";
import { AccountClientGrpc } from "./account.grpc";
import { GetAccountsInput } from "./inputs/get-accounts.input";
import { AccountModel } from "./models/account.model";

@Resolver(() => AccountModel)
export class AccountResolver {
  constructor(
    private readonly accountClient: AccountClientGrpc,
    private readonly userDataLoader: UserDataLoader,
  ) { }

  @Query(() => [AccountModel], { name: "GetAccounts" })
  public async getAccounts(@Args("input") input: GetAccountsInput) {
    const response = await this.accountClient.call("getAccounts", {
      ids: input.ids,
    });
    return response.accounts;
  }

  @Protected()
  @Query(() => AccountModel, { name: "GetAccount" })
  public async getAccount(@Authorized() user: UserModel) {
    const response = await this.accountClient.call("getAccount", {
      id: user.id,
    });

    const account = response.account;
    if (!account) {
      throw new NotFoundException("Account not found");
    }

    return {
      ...account,
      createdAt: timestampToDate(account.createdAt),
      updatedAt: timestampToDate(account.updatedAt),
    };
  }

  @ResolveField(() => UserModel, { name: "user", nullable: true })
  public async getUser(@Parent() account: AccountModel) {
    const { userId } = account;

    if (!userId) return null;

    return this.userDataLoader.batchUsers.load(userId);
  }
}
