import { MessagingService } from "@/infrastructure/messaging/messaging.service";
import { Injectable } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
import { applyFieldMask, RpcStatus, toTimestamp } from "@trash-streamers/common";
import type {
  CreateSystemChatsEvent,
  LoginDetectedEvent,
} from "@trash-streamers/contracts";
import type { GetUserMessagesRequest, GetUserMessagesResponse } from "@trash-streamers/contracts/dist/gen/ts/system-chats";
import * as crypto from "crypto";
import { PinoLogger } from "nestjs-pino";
import { SystemChatsRepository } from "./system-chats.repository";
import { VaultEncryptionService } from "./vault-encryption/vault-encryption.service";

@Injectable()
export class SystemChatsService {
  public constructor(
    private readonly systemChatsRepository: SystemChatsRepository,
    private readonly vaultEncryptionService: VaultEncryptionService,
    private readonly logger: PinoLogger,
    private readonly messagingService: MessagingService,
  ) {
    this.logger.setContext(SystemChatsService.name);
  }

  public async createChats(data: CreateSystemChatsEvent) {
    const { userId } = data;

    const existingChat =
      await this.systemChatsRepository.byUserIdSystemChat(userId);
    if (existingChat) {
      this.logger.warn({ userId }, "System chat already exists, skipping");
      return;
    }

    const rawKey = crypto.randomBytes(32).toString("base64");

    const encryptedKey =
      await this.vaultEncryptionService.encryptKeyForDb(rawKey);

    const chat = await this.systemChatsRepository.createChat(
      userId,
      encryptedKey,
    );

    if (!chat) {
      this.logger.error({ userId }, "Failed to create system chat");
    }
  }

  public async sendSystemNotification(data: LoginDetectedEvent) {
    const { userId, date, device, service, geolocation } = data;

    const title = "Совершён вход в аккаунт";
    const description = `${title}\nДата входа: ${date}, Устройство: ${device}, Сервис: ${service}, Геопозиция: ${geolocation}\nЕсли это были не вы, срочно завершите этот подозрительный сеанс.`;

    const chat = await this.systemChatsRepository.byUserIdSystemChat(userId);

    if (!chat || !chat.chatKey) {
      this.logger.error({ userId }, "System chat or key not found");
      return;
    }

    const rawKeyBase64 = await this.vaultEncryptionService.decryptKeyFromDb(
      chat.chatKey.encryptedKey,
    );

    const rawKey = Buffer.from(rawKeyBase64, "base64");

    const encrypted = this.encryptMessageLocal(description, rawKey);

    const message = await this.systemChatsRepository.saveMessage({
      chatId: chat.id,
      senderId: "SYSTEM",
      content: encrypted.content,
      authTag: encrypted.authTag,
      initialVector: encrypted.iv,
    });

    await this.messagingService.notificationLogin({
      userId: userId,
      chatId: chat.id,
      messageId: message.id,
      content: message.content,
      authTag: message.authTag,
      iv: message.initialVector,
    });

    this.logger.info(
      { userId },
      "System notification sent to queue for gateway",
    );
  }

  public async getUserMessages(data: GetUserMessagesRequest) {
    const { userId, publicKey, selectMask } = data;

    const chat = await this.systemChatsRepository.findUserMessages(userId);

    if (!chat || !chat.chatKey) {
      this.logger.error({ userId }, "System chat or key not found for retrieval");
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Chat not found",
      });
    }

    const rawKeyBase64 = await this.vaultEncryptionService.decryptKeyFromDb(
      chat.chatKey.encryptedKey,
    );

    const encryptedChatKey = crypto.publicEncrypt(
      {
        key: publicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(rawKeyBase64, "base64")
    ).toString("base64");

    const fullResponse = {
      chatId: chat.id,
      encryptedChatKey,
      messages: chat.messages.map(msg => ({
        id: msg.id,
        chatId: msg.chatId,
        senderId: msg.senderId,
        content: msg.content,
        authTag: msg.authTag,
        initialVector: msg.initialVector || "",
        isEdited: msg.isEdited,
        isDeleted: msg.isDeleted,
        createdAt: toTimestamp(msg.createdAt),
        updatedAt: toTimestamp(msg.updatedAt),
      })),
    };

    const result = applyFieldMask(fullResponse, selectMask.paths) as GetUserMessagesResponse;

    this.logger.debug({
      chatId: chat.id,
      paths: selectMask.paths,
      messageCount: result.messages?.length
    }, "Messages retrieved successfully");

    return result;
  }

  private encryptMessageLocal(text: string, key: Buffer) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");

    return {
      content: encrypted,
      iv: iv.toString("hex"),
      authTag: cipher.getAuthTag().toString("hex"),
    };
  }
}
