import { Controller, Logger } from "@nestjs/common";
import { RmqService } from "src/infrastructure/rmq/rmq.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import type { VideoUploaderEvent } from "@trash-streamers/contracts";
import { UploaderService } from "./uploader.service";

@Controller()
export class UploaderController {
  private readonly logger = new Logger(UploaderController.name);

  constructor(
    private readonly uploaderService: UploaderService,
    private readonly rmqService: RmqService,
  ) {}

  @EventPattern("video.encoder.video.uploader")
  public async mediaAvatarRequested(
    @Payload() data: VideoUploaderEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "video.encoder.video.uploader";

    try {
      await this.uploaderService.playlistSticher(data);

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
