import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import type { User } from "@prisma/generated/client";

@Injectable()
export class UsersRepository {
  public constructor(private readonly prismaService: PrismaService) { }

  public findById(id: string): Promise<User | null> {
    const user = this.prismaService.user.findUnique({
      where: {
        id,
      },
    });
    return user;
  }

  public findByIds(ids: string[]): Promise<User[] | null[]> {
    const users = this.prismaService.user.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
    return users;
  }
  public create(userId: string, userName: string, displayName: string): Promise<User> {
    const user = this.prismaService.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        userName,
        displayName
      },
    });

    return user;
  }

  public update(id: string, data: User): Promise<User> {
    const user = this.prismaService.user.update({
      where: {
        id,
      },
      data: {
        ...data,
      },
    });

    return user;
  }

  public async updateAvatar(
    identifier: string,
    url: string,
    updatedAt: Date,
  ): Promise<string> {
    const user = await this.prismaService.user.update({
      where: {
        id: identifier,
      },
      data: {
        avatar: url,
        updatedAt: updatedAt,
      },
    });

    return user.avatar;
  }

  public async deleteAvatar(key: string, id: string) {
    const user = await this.prismaService.user.update({
      where: {
        id: id,
      },
      data: {
        avatar: null,
      },
    });
  }
}
