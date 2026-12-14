import { Module } from "@nestjs/common";
import { GrpcModule } from "@trash-streamers/common";
import { UsersModule } from "../users/users.module";
import { CommentsClientGrpc } from "./comments.grpc";
import { CommentsResolver } from "./comments.resolver";
import { MessagingModule } from "src/core/messaging/messaging.module";

@Module({
  imports: [
    GrpcModule.register(["COMMENTS_PACKAGE"]),
    UsersModule,
    MessagingModule,
  ],
  providers: [CommentsResolver, CommentsClientGrpc],
})
export class CommentsModule {}
