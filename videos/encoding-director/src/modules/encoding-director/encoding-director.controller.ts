import { Controller, Logger } from "@nestjs/common";
import { EncodingDirectorService } from "./encoding-director.service";
import { RmqService } from "src/infrastructure/rmq/rmq.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import type { VideoEncodingDirectorEvent } from "@trash-streamers/contracts";

@Controller()
export class EncodingDirectorController {
  private readonly logger = new Logger(EncodingDirectorController.name);

  constructor(
    private readonly encodingDirectorService: EncodingDirectorService,
    private readonly rmqService: RmqService,
  ) {}

  @EventPattern("video.encoding.direcor.video.encoding.director")
  public async encodingDirector(
    @Payload() data: VideoEncodingDirectorEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "video.encoding.direcor.video.encoding.director";

    try {
      await this.encodingDirectorService.encoding(data);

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
