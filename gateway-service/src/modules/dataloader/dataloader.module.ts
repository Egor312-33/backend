import { Module } from "@nestjs/common";
import { GrpcModule } from "@trash-streamers/common";
import { UsersClientGrpc } from "../users/users.grpc";
import { LoadersService } from "./loaders.service";
import { EngagementModule } from "../engagement/engagement.module";

@Module({
  imports: [GrpcModule.register(["USERS_PACKAGE"]), EngagementModule],
  providers: [LoadersService, UsersClientGrpc],
  exports: [LoadersService],
})
export class DataLoaderModule {}
