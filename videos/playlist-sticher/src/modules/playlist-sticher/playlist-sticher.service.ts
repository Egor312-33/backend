import { Injectable, Logger } from "@nestjs/common";
import {
  EncodingId,
  isFullVideoFormat,
  type VideoPlaylistSticherEvent,
} from "@trash-streamers/contracts";
import { createReadStream } from "node:fs";
import { unlink, writeFile } from "node:fs/promises";
import { MessagingService } from "src/infrastructure/messaging/messaging.service";
import { StorageService } from "src/infrastructure/storage/storage.service";
import * as os from "node:os";
import { join } from "node:path";

@Injectable()
export class PlaylistSticherService {
  private readonly logger = new Logger(PlaylistSticherService.name);

  constructor(
    private readonly messagingService: MessagingService,
    private readonly storageService: StorageService,
  ) {}

  public async playlistSticher(data: VideoPlaylistSticherEvent) {
    const { videoId, ownerId } = data;

    const encodingId = data.encodingId as EncodingId;

    if (!isFullVideoFormat(encodingId)) {
      this.logger.debug({
        message:
          "Skipping master playlist creation because artifact is not included in HLS playlist.",
        videoId,
        encodingId,
      });

      return;
    }

    const { blobs: encodingArtifacts } = await this.storageService.getBlobs(
      `videos/${ownerId}/${videoId}`,
    );

    if (!encodingArtifacts.length) {
      this.logger.warn({
        message: "No encoding artifacts found.",
        videoId,
      });

      return;
    }

    const hlsPlaylists = encodingArtifacts.filter(
      (encodingArtifact) =>
        encodingArtifact.name.endsWith(".m3u8") &&
        !encodingArtifact.name.includes("master"),
    );

    const resolutions = hlsPlaylists
      .map(
        (hlsPlaylist) =>
          hlsPlaylist.name
            .split("/")
            .pop()
            ?.split(".")[0]
            ?.replace("playlist_", "") as string,
      )
      .sort((resolution1, resolution2) => {
        const height1 = resolution1.replace("p", "");

        const height2 = resolution2.replace("p", "");

        return parseInt(height1, 10) - parseInt(height2, 10);
      });

    this.logger.debug({
      message: "Creating master HLS playlist...",
      videoId,
      encodingId,
      resolutions,
      ownerId,
    });

    const masterPlaylistPath = join(
      os.tmpdir(),
      `master_${videoId}_${resolutions.join("_")}.m3u8`,
    );

    let masterPlaylistContent = "#EXTM3U\n";

    for (const resolution of resolutions) {
      const videoWithResolution = encodingArtifacts.find(
        (encodingArtifact) =>
          encodingArtifact.name.endsWith(".ts") &&
          encodingArtifact.name.includes(resolution),
      );

      if (!videoWithResolution) {
        this.logger.error({
          reason: "Video artifact with given resolution not found.",
          videoId,
          resolution,
        });
      }

      const videoName = videoWithResolution.name
        .split("/")
        .pop()
        ?.split(".")[0];

      if (!videoName) {
        this.logger.error({
          reason: "Video artifact name has invalid format.",
          videoId,
          videoName,
        });
      }

      const [width, height, bitrate] = videoName.split("x");

      if (!width || !height || !bitrate) {
        this.logger.error({
          reason: "Video artifact name has invalid format.",
          videoId,
          videoName,
          width,
          height,
          bitrate,
        });
      }

      const bitrateBps = parseInt(bitrate, 10) * 1000;

      masterPlaylistContent += `#EXT-X-STREAM-INF:BANDWIDTH=${bitrateBps},RESOLUTION=${width}x${height}\n`;

      const playlistPath = `${resolution}/playlist_${resolution}.m3u8`;

      masterPlaylistContent += `${playlistPath}\n`;
    }

    await writeFile(masterPlaylistPath, masterPlaylistContent);

    this.logger.debug({
      message: "HLS master playlist created.",
      videoId,
      encodingId,
      masterPlaylistPath,
    });

    const s3Key = `videos/${ownerId}/${videoId}/master.m3u8`;

    await this.storageService.upload(
      createReadStream(masterPlaylistPath),
      s3Key,
      "application/vnd.apple.mpegurl",
      true,
    );

    await this.messagingService.notifyEncodingFinished({
      videoId,
      ownerId: ownerId,
      path: s3Key,
    });
    this.logger.log({
      message: "HLS master playlist uploaded to S3.",
      videoId,
    });

    await unlink(masterPlaylistPath);
  }
}
