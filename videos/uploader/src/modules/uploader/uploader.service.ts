import { Injectable, Logger } from "@nestjs/common";
import {
  isEncodingContainer,
  mapEncodingContainerToContentType,
  type VideoUploaderEvent,
} from "@trash-streamers/contracts";
import { createReadStream } from "node:fs";
import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { MessagingService } from "src/infrastructure/messaging/messaging.service";
import { StorageService } from "src/infrastructure/storage/storage.service";

@Injectable()
export class UploaderService {
  private readonly logger = new Logger(UploaderService.name);

  constructor(
    private readonly messagingService: MessagingService,
    private readonly storageService: StorageService,
  ) {}

  public async playlistSticher(data: VideoUploaderEvent) {
    const { videoId, artifactsDirectory, encodingId, ownerId } = data;

    this.logger.debug({
      message: "Uploading video artifacts...",
      videoId,
      artifactsDirectory,
      encodingId,
      ownerId,
    });

    const files = await readdir(artifactsDirectory);

    await Promise.all(
      files.map(async (fileName) => {
        const extension = fileName.split(".").pop();

        if (!isEncodingContainer(extension)) {
          this.logger.warn({
            message: "Unsupported artifact extension.",
            videoId,
            fileName,
          });

          return;
        }

        const fullPath = join(artifactsDirectory, fileName);

        const contentType = mapEncodingContainerToContentType(extension);

        const s3Key = `videos/${ownerId}/${videoId}/${encodingId}/${fileName}`;

        await this.storageService.upload(
          createReadStream(fullPath),
          s3Key,
          contentType,
        );
      }),
    );

    this.logger.log({
      message: "Video artifacts uploaded.",
      videoId,
      artifactsDirectory,
      ownerId,
      encodingId,
    });

    try {
      await rm(artifactsDirectory, { recursive: true, force: true });

      this.logger.debug({
        message: "Directory removed from shared storage.",
        artifactsDirectory,
      });
    } catch (error) {
      this.logger.error({
        message: "Failed to remove directory from shared storage.",
        artifactsDirectory,
        error,
      });
    }

    this.messagingService.playlistSticher({ videoId, encodingId, ownerId });
  }
}
