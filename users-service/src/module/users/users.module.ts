import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UsersController } from "./users.controller";
import { UsersRepository } from "./users.repository";
import { RmqService } from "@/infrastructure/rmq/rmq.service";
import { MessagingModule } from "@/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, RmqService],
})
export class UsersModule {}
