import { Module } from "@nestjs/common";
import { MediaResolver } from "./media.resolver";
import { GrpcModule } from "@trash-streamers/common";
import { MediaClientGrpc } from "./media.grpc";

@Module({
  imports: [GrpcModule.register(["MEDIA_PACKAGE"])],
  providers: [MediaResolver, MediaClientGrpc],
  exports: [MediaClientGrpc],
})
export class MediaModule {}
