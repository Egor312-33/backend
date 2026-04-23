import { Module } from "@nestjs/common";
import { VaultEncryptionService } from "./vault-encryption.service";

@Module({
  providers: [VaultEncryptionService],
  exports: [VaultEncryptionService],
})
export class VaultEncryptionModule {}
