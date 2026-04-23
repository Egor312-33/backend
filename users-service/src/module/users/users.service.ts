import { MessagingService } from "@/infrastructure/messaging/messaging.service";
import { Injectable } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus, toTimestamp } from "@trash-streamers/common";
import type { AvatarRequestedEvent, CreateUsersEvent } from "@trash-streamers/contracts";
import { Folder } from "@trash-streamers/contracts/dist/gen/ts/media";
import type {
  DeleteAvatarProfileRequest,
  GetMeRequest,
  GetUsersRequest,
} from "@trash-streamers/contracts/dist/gen/ts/users";
import { nanoid } from "nanoid";
import { PinoLogger } from "nestjs-pino";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  public constructor(
    private readonly usersRepository: UsersRepository,
    private readonly messagingService: MessagingService,
    private readonly logger: PinoLogger,
  ) { }

  public async getMe(data: GetMeRequest) {
    const { id } = data;
    console.log("Searching for account with ID:", id);

    const profile = await this.usersRepository.findById(id);

    if (!profile)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "User not found",
      });

    return {
      user: {
        id: profile.id,
        displayName: profile.displayName,
        avatar: profile.avatar,
        userName: profile.userName,
        updatedAt: toTimestamp(profile.updatedAt) as any,
        createdAt: toTimestamp(profile.createdAt) as any,
      },
    };
  }

  public async getUsers(data: GetUsersRequest) {
    const { ids } = data;
    console.log("ids", ids);
    const users = await this.usersRepository.findByIds(ids);

    console.log("users", users);
    if (users.length === 0)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Users not found",
      });

    return {
      users: users.map((acc) => ({
        id: acc.id,
        userName: acc.userName,
        avatar: acc.avatar || "",
        displayName: acc.displayName,
        createdAt: toTimestamp(acc.createdAt) as any,
        updatedAt: toTimestamp(acc.updatedAt) as any,
      })),
    };
  }

  public async updateAvatarProfile(data: AvatarRequestedEvent) {
    const { identifier, folder, url, updatedAt } = data;

    if (folder !== Folder.AVATAR)
      throw new RpcException({
        code: RpcStatus.INVALID_ARGUMENT,
        details: `Invalid folder for user avatar update. Expected AVATAR, received ${folder}`,
      });

    const key = await this.usersRepository.updateAvatar(
      identifier,
      url,
      new Date(updatedAt),
    );
    return { key: key };
  }

  public async deleteAvatarProfile(data: DeleteAvatarProfileRequest) {
    const { key, userId } = data;

    console.log("key", key, userId);
    const profile = await this.usersRepository.findById(userId);

    if (!profile)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "User not found",
      });

    const ava = await this.usersRepository.deleteAvatar(key, userId);

    console.log("я тут", ava, profile);
    if (profile.avatar) {
      await this.messagingService.deleteAvatarRequested({
        url: key,
      });
    }
    return { ok: true };
  }

  public async createUser(data: CreateUsersEvent) {
    const { userId } = data;

    const profile = await this.usersRepository.findById(userId);

    if (profile)
      this.logger.error(
        "User has already been created: ",
        userId,
      );

    const userName = nanoid(12);
    const displayName = nanoid(8)
    const newProfile = await this.usersRepository.create(userId, userName, displayName);

    if (newProfile)
      this.logger.error(
        "Error creating user: ",
        userId,
      );
  }
}
