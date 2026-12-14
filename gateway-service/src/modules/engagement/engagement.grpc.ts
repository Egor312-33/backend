import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { EngagementServiceClient } from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class EngagementClientGrpc extends AbstractGrpcClient<EngagementServiceClient> {
  public constructor(@InjectGrpcClient("ENGAGEMENT_PACKAGE") client: ClientGrpc) {
    super(client, "EngagementService");
  }
}
