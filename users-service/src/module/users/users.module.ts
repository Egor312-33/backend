import { MessagingModule } from "@/infrastructure/messaging/messaging.module";
import { RmqService } from "@/infrastructure/rmq/rmq.service";
import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller";
import { UsersRepository } from "./users.repository";
import { UsersService } from "./users.service";

@Module({
  imports: [MessagingModule],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, RmqService],
})
export class UsersModule { }
