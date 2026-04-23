import { Module } from "@nestjs/common";
import { DownloaderService } from "./downloader.service";
import { DownloaderController } from "./downloader.controller";
import { MessagingModule } from "src/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule],
  controllers: [DownloaderController],
  providers: [DownloaderService],
})
export class DownloaderModule {}
