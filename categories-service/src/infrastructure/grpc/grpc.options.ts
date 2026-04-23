import type { GrpcOptions } from "@nestjs/microservices";
import { PROTO_PATHS } from "@trash-streamers/contracts";

export const grpcPackages = ["category.v1"];

export const grpcProtoPaths = [PROTO_PATHS.CATEGORY];

export const grpcLoader: NonNullable<GrpcOptions["options"]["loader"]> = {
  keepCase: false,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};
