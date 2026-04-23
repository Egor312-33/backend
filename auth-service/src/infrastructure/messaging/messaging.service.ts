import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type {
  CreateSystemChatsEvent,
  CreateUsersEvent,
  LoginDetectedEvent,
  OtpRequestedEvent
} from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("NOTIFICATIONS_CLIENT") private readonly notificationClient: ClientProxy,
    @Inject("SYSTEM_CHATS_CLIENT") private readonly systemChatsClient: ClientProxy,
    @Inject("USERS_CLIENT") private readonly usersClient: ClientProxy,
  ) { }

  public async otpRequested(data: OtpRequestedEvent) {
    return this.notificationClient.emit("auth.otp.requested", data);
  }

  public async createSystemChatRequested(data: CreateSystemChatsEvent) {
    return this.systemChatsClient.emit("auth.create.system.chat.requested", data);
  }

  public async loginDetected(data: LoginDetectedEvent) {
    return this.systemChatsClient.emit("auth.login.detected", data);
  }

  public async creaceUsers(data: CreateUsersEvent) {
    return this.usersClient.emit("auth.create.users", data)
  }
}
