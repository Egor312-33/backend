import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { AvatarDeleteEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("MEDIA_CLIENT") private readonly mediaClient: ClientProxy,
  ) {}

  public async avatarDelete(data: AvatarDeleteEvent) {
    return this.mediaClient.emit("category.delete.avatar", data);
  }
}
