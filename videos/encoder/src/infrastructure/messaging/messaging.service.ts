import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { VideoUploaderEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("UPLOADER_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async encoder(data: VideoUploaderEvent) {
    return this.client.emit("video.encoder.video.uploader", data);
  }
}
