import { Controller, Logger } from "@nestjs/common";
import { PlaylistSticherService } from "./playlist-sticher.service";
import { RmqService } from "src/infrastructure/rmq/rmq.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import type { VideoPlaylistSticherEvent } from "@trash-streamers/contracts";

@Controller()
export class PlaylistSticherController {
  private readonly logger = new Logger(PlaylistSticherController.name);

  constructor(
    private readonly playlistSticherService: PlaylistSticherService,
    private readonly rmqService: RmqService,
  ) {}

  @EventPattern("video.uploader.video.playlist.sticher")
  public async mediaAvatarRequested(
    @Payload() data: VideoPlaylistSticherEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "video.uploader.video.playlist.sticher";

    try {
      await this.playlistSticherService.playlistSticher(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error(
        "PlaylistSticher processing error: ",
        error.message ?? error,
      );

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }
}
