import { Module } from "@nestjs/common";
import { NotificationsUsersService } from "./notifications-users.service";
import { NotificationsUsersController } from "./notifications-users.controller";
import { NotificationUsersRepository } from "./notifications-users.repository";

@Module({
  controllers: [NotificationsUsersController],
  providers: [NotificationsUsersService, NotificationUsersRepository],
})
export class NotificationsUsersModule {}
