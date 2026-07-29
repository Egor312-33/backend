import { Module } from "@nestjs/common";
import { GrpcModule } from "@trash-streamers/common";
import { UsersClientGrpc } from "../users/users.grpc";
import { AccountClientGrpc } from "./account.grpc";
import { AccountResolver } from "./account.resolver";
import { DataLoaderModule } from "../dataloader/dataloader.module";

@Module({
  imports: [
    GrpcModule.register(["ACCOUNT_PACKAGE", "USERS_PACKAGE"]),
    DataLoaderModule,
  ],
  providers: [AccountResolver, AccountClientGrpc, UsersClientGrpc],
})
export class AccountModule {}
