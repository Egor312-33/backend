import type { GrpcOptions } from "@nestjs/microservices";
import { PROTO_PATHS } from "@trash-streamers/contracts";

export const grpcPackages = ["media.v1"];

export const grpcProtoPaths = [PROTO_PATHS.MEDIA];

export const grpcLoader: NonNullable<GrpcOptions["options"]["loader"]> = {
  keepCase: false,
  longs: String,
  enums: String,
  defaults: true,
  objects: true,
};
