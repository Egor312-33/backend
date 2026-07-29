import { Injectable } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@trash-streamers/common";
import {
  type GetAccountRequest,
  type GetAccountsRequest,
} from "@trash-streamers/contracts/dist/gen/ts/account";
import { AccountRepository } from "./account.repository";

@Injectable()
export class AccountService {
  public constructor(private readonly accountRepository: AccountRepository) {}

  public async getAccount(data: GetAccountRequest) {
    const account = await this.accountRepository.findById(data.id);

    if (!account)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Account not found",
      });

    return {
      account: {
        ...account,
        phone: account.phone ?? "",
        email: account.email ?? "",
        userId: account.id,
      },
    };
  }

  public async getAccounts(data: GetAccountsRequest) {
    const accounts = await this.accountRepository.findByIds(data.ids);

    if (accounts.length === 0)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Accounts not found",
      });

    return {
      accounts: accounts.map((acc) => ({
        ...acc,
        phone: acc.phone ?? "",
        email: acc.email ?? "",
        userId: acc.id,
      })),
    };
  }
}
