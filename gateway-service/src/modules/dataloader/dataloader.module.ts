import { Module } from "@nestjs/common";
import { UserDataLoader } from "./user.dataloader";
import { GrpcModule } from "@trash-streamers/common";
import { UsersClientGrpc } from "../users/users.grpc";

@Module({
  imports: [GrpcModule.register(["USERS_PACKAGE"])],
  providers: [UserDataLoader, UsersClientGrpc],
  exports: [UserDataLoader],
})
export class DataLoaderModule {}
