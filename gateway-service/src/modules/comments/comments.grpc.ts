import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { CommentServiceClient } from "@trash-streamers/contracts/dist/gen/ts/comments";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class CommentsClientGrpc extends AbstractGrpcClient<CommentServiceClient> {
  public constructor(@InjectGrpcClient("COMMENTS_PACKAGE") client: ClientGrpc) {
    super(client, "CommentService");
  }
}
