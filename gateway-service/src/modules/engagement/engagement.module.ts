import { Module } from "@nestjs/common";
import { GrpcModule } from "@trash-streamers/common";
import { EngagementClientGrpc } from "./engagement.grpc";
import { EngagementPublisher } from "./engagement.publisher";
import { EngagementResolver } from "./engagement.resolver";

@Module({
  imports: [GrpcModule.register(["ENGAGEMENT_PACKAGE"])],
  providers: [EngagementResolver, EngagementClientGrpc, EngagementPublisher],
})
export class EngagementModule {}
