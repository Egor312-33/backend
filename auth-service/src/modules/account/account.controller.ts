import { Controller, UseInterceptors } from "@nestjs/common";
import { AccountService } from "./account.service";
import { GrpcMethod } from "@nestjs/microservices";
import {
  type GetAccountRequest,
  type GetAccountResponse,
  type GetAccountsRequest,
  type GetAccountsResponse,
} from "@trash-streamers/contracts/dist/gen/ts/account";
import { GrpcDateInterceptor } from "@/shared/interceptors/grpc-date.interceptor";

@UseInterceptors(GrpcDateInterceptor)
@Controller()
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @GrpcMethod("AccountService", "GetAccount")
  public async getAccount(
    data: GetAccountRequest,
  ): Promise<GetAccountResponse> {
    return await this.accountService.getAccount(data);
  }

  @GrpcMethod("AccountService", "GetAccounts")
  public async getAccounts(
    data: GetAccountsRequest,
  ): Promise<GetAccountsResponse> {
    return await this.accountService.getAccounts(data);
  }
}
