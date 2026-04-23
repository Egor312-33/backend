import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import type { VideoPlaylistSticherEvent } from "@trash-streamers/contracts";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("PLAYLIST_STICHER_CLIENT") private readonly client: ClientProxy,
  ) {}

  public async playlistSticher(data: VideoPlaylistSticherEvent) {
    return this.client.emit("video.uploader.video.playlist.sticher", data);
  }
}
