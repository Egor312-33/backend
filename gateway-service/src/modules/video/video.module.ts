import { Module } from "@nestjs/common";
import { VideoResolver } from "./video.resolver";
import { GrpcModule } from "@trash-streamers/common";
import { VideoClientGrpc } from "./video.grpc";

@Module({
  imports: [GrpcModule.register(["VIDEO_PACKAGE"])],
  providers: [VideoResolver, VideoClientGrpc],
})
export class VideoModule {}
