import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import type { NotificationType } from "@prisma/generated/enums";

@Injectable()
export class NotificationUsersRepository {
  public constructor(private readonly prismaService: PrismaService) {}

  public async create(
    userId: string,
    title: string,
    message: string,
    type: NotificationType,
  ) {
    return this.prismaService.notification.create({
      data: {
        userId,
        title,
        message,
        type,
      },
    });
  }
}
