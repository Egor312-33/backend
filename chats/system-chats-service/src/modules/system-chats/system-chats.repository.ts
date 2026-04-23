import { Injectable } from "@nestjs/common";

import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import type { SystemChat, SystemMessage } from "@prisma/generated/client";
import { SystemChatGetPayload } from "@prisma/generated/models";

export type SystemChatWithKey = SystemChatGetPayload<{
  include: { chatKey: true };
}>;
export type SystemChatWithKeyWithMessages = SystemChatGetPayload<{
  include: { chatKey: true, messages: true };
}>;

@Injectable()
export class SystemChatsRepository {
  public constructor(private readonly prismaService: PrismaService) { }

  public async createChat(
    userId: string,
    encryptedKey: string,
  ): Promise<SystemChat> {
    return this.prismaService.systemChat.create({
      data: {
        userId: userId,
        chatKey: {
          create: {
            encryptedKey: encryptedKey,
          },
        },
      },
    });
  }

  public async byUserIdSystemChat(
    userId: string,
  ): Promise<SystemChatWithKey | null> {
    return this.prismaService.systemChat.findUnique({
      where: {
        userId,
      },
      include: {
        chatKey: true,
      },
    });
  }

  public async saveMessage(data: {
    chatId: string;
    senderId: string;
    content: string;
    authTag: string;
    initialVector: string;
  }): Promise<SystemMessage> {
    return this.prismaService.systemMessage.create({
      data,
    });
  }

  public async findUserMessages(userId: string): Promise<SystemChatWithKeyWithMessages | null> {
    return this.prismaService.systemChat.findUnique({
      where: { userId },
      include: {
        chatKey: true,
        messages: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });
  }
}
