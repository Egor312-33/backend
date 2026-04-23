import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { NotificationLoginEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("GATEWAY_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async notificationLogin(data: NotificationLoginEvent) {
    return this.client.emit("gateway.notification.login", data);
  }
}
