
import { getVaultClient } from "@/config";
import {
  Injectable,
  InternalServerErrorException
} from "@nestjs/common";
import * as crypto from "crypto";

@Injectable()
export class VaultEncryptionService {

  private get client() {
    return getVaultClient();
  }

  public async getGrpcCertificates(commonName: string) {
    try {
      const result = await this.client.write("pki/issue/service-role", {
        common_name: commonName,
        ttl: "720h", // 30 дней
      });

      return {
        ca: result.data.issuing_ca,
        cert: result.data.certificate,
        key: result.data.private_key,
      };
    } catch (e) {
      throw new InternalServerErrorException(
        `Vault PKI Error: ${e.message}`,
      );
    }
  }

  public async encryptKeyForDb(rawChatKey: string): Promise<string> {
    try {
      const result = await this.client.write("transit/encrypt/system-chats", {
        plaintext: Buffer.from(rawChatKey).toString("base64"),
      });

      return result.data.ciphertext;

    } catch (e) {
      throw new InternalServerErrorException(
        `Vault Encrypt Error: ${e.message}`,
      );
    }
  }

  public async decryptKeyFromDb(encryptedDbKey: string): Promise<string> {
    try {
      const result = await this.client.write("transit/decrypt/system-chats", {
        ciphertext: encryptedDbKey,
      });

      return Buffer.from(result.data.plaintext, "base64").toString("utf-8");
    } catch (e) {
      throw new InternalServerErrorException(
        `Vault Decrypt Error: ${e.message}`,
      );
    }
  }

  public async getDecryptedKeyForClient(
    encryptedDbKey: string,
    clientPublicKey: string,
  ): Promise<string> {
    try {
      const rawKey = await this.decryptKeyFromDb(encryptedDbKey);
      const rawKeyBuffer = Buffer.from(rawKey, "utf-8");

      const encryptedForClient = crypto.publicEncrypt(
        {
          key: clientPublicKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: "sha256",
        },
        rawKeyBuffer,
      );

      return encryptedForClient.toString("base64");
    } catch (e) {
      throw new InternalServerErrorException(
        `Vault Rewrap Error: ${e.message}`,
      );
    }
  }
}
