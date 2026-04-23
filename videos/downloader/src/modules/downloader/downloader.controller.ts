import { Controller, Logger } from "@nestjs/common";
import { DownloaderService } from "./downloader.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import { RmqService } from "src/infrastructure/rmq/rmq.service";
import type { VideoDownloadedEvent } from "@trash-streamers/contracts";

@Controller()
export class DownloaderController {
  private readonly logger = new Logger(DownloaderController.name);

  constructor(
    private readonly downloaderService: DownloaderService,
    private readonly rmqService: RmqService,
  ) {}

  @EventPattern("video.video.downloaded")
  public async mediaAvatarRequested(
    @Payload() data: VideoDownloadedEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "video.video.downloaded";

    try {
      await this.downloaderService.downloader(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error(
        "Downloader processing error: ",
        error.message ?? error,
      );

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }
}
