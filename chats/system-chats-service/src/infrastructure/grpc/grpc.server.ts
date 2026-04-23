import { VaultEncryptionService } from "@/modules/system-chats/vault-encryption/vault-encryption.service";
import * as grpc from '@grpc/grpc-js';
import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { type MicroserviceOptions, Transport } from "@nestjs/microservices";
import type { AllConfigs } from "@trash-streamers/common";
import { grpcLoader, grpcPackages, grpcProtoPaths } from "./grpc.options";

export async function createGrpcServer(
  app: INestApplication,
  config: ConfigService<AllConfigs>,
) {
  const vaultService = app.get(VaultEncryptionService);

  const certs = await vaultService.getGrpcCertificates('system-chats.service');

  const host = config.get("grpc.host", { infer: true });
  const port = config.get("grpc.port", { infer: true });

  const url = `${host}:${port}`;

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: grpcPackages,
      protoPath: grpcProtoPaths,
      url,
      credentials: grpc.ServerCredentials.createSsl(
        Buffer.from(certs.ca),
        [{
          cert_chain: Buffer.from(certs.cert),
          private_key: Buffer.from(certs.key),
        }],
        true
      ),
      loader: grpcLoader,
    }
  });
}
