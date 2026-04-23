import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { VideoEncodingDirectorEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("ENCODING_DIRECTOR_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async encoder(data: VideoEncodingDirectorEvent) {
    return this.client.emit(
      "video.encoding.direcor.video.encoding.director",
      data,
    );
  }
}
