import { Module } from "@nestjs/common";
import { CategoryResolver } from "./category.resolver";
import { GrpcModule } from "@trash-streamers/common";
import { CategoryClientGrpc } from "./category.grpc";
import { MediaClientGrpc } from "../media/media.grpc";

@Module({
  imports: [GrpcModule.register(["CATEGORY_PACKAGE", "MEDIA_PACKAGE"])],
  providers: [CategoryResolver, CategoryClientGrpc, MediaClientGrpc],
})
export class CategoryModule {}
