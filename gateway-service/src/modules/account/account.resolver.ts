import { NotFoundException } from "@nestjs/common";
import { Args, Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";
import { Authorized, Loaders, Protected } from "src/shared/decorators";
import { UserModel } from "../users/models/user.model";
import { AccountClientGrpc } from "./account.grpc";
import { GetAccountsInput } from "./inputs/get-accounts.input";
import { AccountModel } from "./models/account.model";
import { LoadersContext } from "../dataloader/loaders.service";

@Resolver(() => AccountModel)
export class AccountResolver {
  constructor(private readonly accountClient: AccountClientGrpc) {}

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
    console.log("account", account);
    if (!account) {
      throw new NotFoundException("Account not found");
    }

    return account;
  }

  @ResolveField(() => UserModel, { name: "user", nullable: true })
  public getUser(
    @Parent() account: AccountModel,
    @Loaders() loaders: LoadersContext,
  ) {
    if (!account.userId) return null;
    return loaders.users.load(account.userId);
  }
}
