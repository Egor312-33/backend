import { MessagingModule } from "@/infrastructure/messaging/messaging.module";
import { Module } from "@nestjs/common";
import { SystemChatsGrpcController } from "./system-chats.grpc.controller";
import { SystemChatsRepository } from "./system-chats.repository";
import { SystemChatsRmqController } from "./system-chats.rmq.controller";
import { SystemChatsService } from "./system-chats.service";
import { VaultEncryptionModule } from "./vault-encryption/vault-encryption.module";

@Module({
  controllers: [SystemChatsRmqController, SystemChatsGrpcController],
  providers: [SystemChatsService, SystemChatsRepository],
  imports: [VaultEncryptionModule, MessagingModule],
})
export class SystemChatsModule { }
