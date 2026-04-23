import { Injectable } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus, toTimestamp } from "@trash-streamers/common";
import type {
  GetAccountRequest,
  GetAccountsRequest,
  Role,
} from "@trash-streamers/contracts/dist/gen/ts/account";
import { AccountRepository } from "./account.repository";

@Injectable()
export class AccountService {
  public constructor(private readonly accountRepository: AccountRepository) { }

  public async getAccount(data: GetAccountRequest) {
    const { id } = data;


    const account = await this.accountRepository.findById(id);

    if (!account)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Account not found",
      });

    return {
      account: {
        id: account.id,
        phone: account.phone ?? "",
        email: account.email,
        isPhoneVerified: account.isPhoneVerified,
        isEmailVerified: account.isEmailVerified,
        userId: account.id,
        role: account.role as Role,
        createdAt: toTimestamp(account.createdAt) as any,
        updatedAt: toTimestamp(account.updatedAt) as any,
      },
    };
  }

  public async getAccounts(data: GetAccountsRequest) {
    const { ids } = data;

    const accounts = await this.accountRepository.findByIds(ids);

    console.log("проверю", accounts);
    if (accounts.length === 0)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Accounts not found",
      });
    return {
      accounts: accounts.map((acc) => ({
        id: acc.id,
        phone: acc.phone,
        email: acc.email,
        isPhoneVerified: acc.isPhoneVerified,
        isEmailVerified: acc.isEmailVerified,
        role: acc.role as any,
        userId: acc.id,
        updatedAt: acc.updatedAt as any,
        createdAt: acc.createdAt as any,
      })),
    };
  }
}
