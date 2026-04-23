import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { VideoEncodingFinishedEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("VIDEO_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async notifyEncodingFinished(data: VideoEncodingFinishedEvent) {
    return this.client.emit("playlist.sticher.video.encoding.finished", data);
  }
}
