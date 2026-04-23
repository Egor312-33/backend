import { Module } from "@nestjs/common";
import { UploaderController } from "./uploader.controller";
import { UploaderService } from "./uploader.service";
import { StorageModule } from "src/infrastructure/storage/storage.module";
import { MessagingModule } from "src/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule, StorageModule],
  controllers: [UploaderController],
  providers: [UploaderService],
})
export class UploaderModule {}
