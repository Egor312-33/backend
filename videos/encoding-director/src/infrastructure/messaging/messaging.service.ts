import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { VideoEncodingRequestedEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("ENCODER_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async encodingDirector(data: VideoEncodingRequestedEvent) {
    return this.client.emit("video.encoding.director.video.encoding", data);
  }
}
