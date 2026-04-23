import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { VideoServiceClient } from "@trash-streamers/contracts/dist/gen/ts/video";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class VideoClientGrpc extends AbstractGrpcClient<VideoServiceClient> {
  public constructor(@InjectGrpcClient("VIDEO_PACKAGE") client: ClientGrpc) {
    super(client, "VideoService");
  }
}
