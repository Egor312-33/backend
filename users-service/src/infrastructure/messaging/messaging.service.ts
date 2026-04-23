import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { AvatarDeleteEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("MEDIA_CLIENT") private readonly mediaClient: ClientProxy,
  ) { }

  public async deleteAvatarRequested(data: AvatarDeleteEvent) {
    return this.mediaClient.emit("users.delete.avatar", data);
  }
}
