import { Injectable, Logger } from "@nestjs/common";
import {
  isFullVideoFormat,
  isPreviewFormat,
  isThumbnailsFormat,
  type VideoEncodingRequestedEvent,
} from "@trash-streamers/contracts";
import Ffmpeg from "fluent-ffmpeg";
import { mkdir } from "fs/promises";
import { MessagingService } from "src/infrastructure/messaging/messaging.service";
import { RedisService } from "src/infrastructure/redis/redis.service";
import {
  FfmpegProgressEvent,
  GeneratePreviewPayload,
  GenerateThumbnailsPayload,
  TranscodeVideoPayload,
} from "./downloader.interfaces";
import * as os from "os";

@Injectable()
export class EncoderService {
  private readonly sharedDir =
    process.env.SHARED_DIRECTORY || "C:/temp/video-storage";

  private readonly logger = new Logger(EncoderService.name);

  public constructor(
    private readonly messagingService: MessagingService,
    private readonly redisService: RedisService,
  ) {}

  public async execute(data: VideoEncodingRequestedEvent) {
    const { location, videoId, videoContainer, encoding, ownerId } = data;

    this.logger.debug({
      message: "Encoding video...",
      videoId,
      location,
      videoContainer,
      ownerId,
      encodingId: encoding.id,
    });

    const outputPath = `${this.sharedDir}/${videoId}/${encoding.id}`;

    await mkdir(outputPath, { recursive: true });

    const redisProgressKey = `${videoId}-encoding-progress`;

    await this.redisService.hset(redisProgressKey, { [encoding.id]: "0%" });

    try {
      if (isFullVideoFormat(encoding.id)) {
        await this.transcodeVideo({
          location,
          outputPath,
          encoding,
          redisProgressKey,
        });
      } else if (isPreviewFormat(encoding.id)) {
        await this.generatePreview({
          location,
          outputPath,
          encoding,
        });
      } else if (isThumbnailsFormat(encoding.id)) {
        await this.generateThumbnails({
          location,
          outputPath,
          videoId,
          encoding,
        });
      } else {
        throw new Error(`Encoding id not supported: ${encoding.id}`);
      }
    } catch (error) {
      this.logger.error({
        message: "Error during encoding process.",
        videoId,
        encodingId: encoding.id,
        ownerId,
        error,
      });

      await this.redisService.hset(redisProgressKey, {
        [encoding.id]: "failed",
      });

      throw error;
    }

    await this.redisService.hset(redisProgressKey, { [encoding.id]: "100%" });

    this.logger.log({
      message: "Video encoded.",
      videoId,
      encodingId: encoding.id,
      outputPath,
      ownerId,
    });

    await this.messagingService.encoder({
      videoId,
      artifactsDirectory: outputPath,
      encodingId: encoding.id,
      ownerId,
    });
  }

  private async transcodeVideo(payload: TranscodeVideoPayload): Promise<void> {
    const { location, outputPath, encoding, redisProgressKey } = payload;

    await new Promise((resolve, reject) => {
      Ffmpeg()
        .input(location)
        .inputOptions("-y")
        .outputOptions([
          `-s ${encoding.width}x${encoding.height}`,
          `-b:v ${encoding.bitrate}k`,
          `-r ${encoding.fps}`,
          "-c:a aac",
          "-ar 48000",
          "-c:v h264",
          "-profile:v main",
          "-crf 20",
          "-sc_threshold 0",
          "-g 48",
          "-keyint_min 48",
          "-hls_time 10",
          "-hls_playlist_type vod",
          "-hls_flags single_file",
          `-hls_segment_filename ${outputPath}/${encoding.width}x${encoding.height}x${encoding.bitrate}.${encoding.container}`,
        ])
        .output(`${outputPath}/playlist_${encoding.id}.m3u8`)
        .on("end", resolve)
        .on("error", reject)
        .on("progress", async (event: FfmpegProgressEvent) => {
          const progress = event.percent
            ? `${Math.floor(event.percent)}%`
            : "unknown";

          await this.redisService.hset(redisProgressKey, {
            [encoding.id]: progress,
          });
        })
        .run();
    });
  }

  private async generatePreview(
    payload: GeneratePreviewPayload,
  ): Promise<void> {
    const { location, outputPath, encoding } = payload;

    await new Promise((resolve, reject) => {
      Ffmpeg()
        .input(location)
        .outputOptions([
          "-y",
          "-ss 00:00:00",
          "-t 4",
          "-an",
          "-vf",
          `scale=${encoding.width}:${encoding.height}`,
          `-b:v ${encoding.bitrate}k`,
          `-r ${encoding.fps}`,
        ])
        .output(
          `${outputPath}/${encoding.width}x${encoding.height}x${encoding.bitrate}.${encoding.container}`,
        )
        .on("end", resolve)
        .on("error", reject)
        .run();
    });
  }

  private async generateThumbnails(
    payload: GenerateThumbnailsPayload,
  ): Promise<void> {
    const { location, outputPath, videoId, encoding } = payload;

    await new Promise<void>((resolve, reject) => {
      const tempDir = os.tmpdir();

      const tempPattern = `${tempDir}/${videoId}_thumb%03d.png`;

      Ffmpeg()
        .input(location)
        .outputOptions(["-y", "-vf", "fps=1/10,scale=320:240", "-frames:v 800"])
        .output(tempPattern)
        .on("end", async () => {
          await new Promise((resolveCombine, rejectCombine) => {
            Ffmpeg()
              .input(tempPattern)
              .outputOptions(["-y", "-filter_complex", "tile=20x40"])
              .output(`${outputPath}/${encoding.id}.${encoding.container}`)
              .on("end", resolveCombine)
              .on("error", rejectCombine)
              .run();
          });

          resolve();
        })
        .on("error", reject)
        .run();
    });
  }
}
