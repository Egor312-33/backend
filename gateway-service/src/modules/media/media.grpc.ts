import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { MediaServiceClient } from "@trash-streamers/contracts/dist/gen/ts/media";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class MediaClientGrpc extends AbstractGrpcClient<MediaServiceClient> {
  public constructor(@InjectGrpcClient("MEDIA_PACKAGE") client: ClientGrpc) {
    super(client, "MediaService");
  }
}
