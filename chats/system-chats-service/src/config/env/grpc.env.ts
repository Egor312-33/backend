import { registerAs } from "@nestjs/config";
import {
  type GrpcConfig,
  GrpcValidator,
  validateEnv,
} from "@trash-streamers/common";
import { getVaultCache } from "../vault-secrets.loader";

export const grpcEnv = registerAs<GrpcConfig>("grpc", () => {

  const configSource = {
    ...process.env,
    ...getVaultCache()
  };

  const validated = validateEnv(configSource, GrpcValidator);

  return {
    host: validated.GRPC_HOST,
    port: validated.GRPC_PORT,
  };
});
