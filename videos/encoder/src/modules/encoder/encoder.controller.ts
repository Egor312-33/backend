import { Controller, Logger } from "@nestjs/common";
import { EncoderService } from "./encoder.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import { RmqService } from "src/infrastructure/rmq/rmq.service";
import type { VideoEncodingRequestedEvent } from "@trash-streamers/contracts";

@Controller()
export class EncoderController {
  private readonly logger = new Logger(EncoderController.name);

  constructor(
    private readonly encoderService: EncoderService,
    private readonly rmqService: RmqService,
  ) {}

  @EventPattern("video.encoding.director.video.encoding")
  public async mediaAvatarRequested(
    @Payload() data: VideoEncodingRequestedEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "video.encoding.director.video.encoding";

    try {
      await this.encoderService.execute(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error("Encoder processing error: ", error.message ?? error);

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }
}
