import { Injectable } from "@nestjs/common";
import type { VideoDownloadedEvent } from "@trash-streamers/contracts";
import axios from "axios";
import { createWriteStream, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { MessagingService } from "src/infrastructure/messaging/messaging.service";

@Injectable()
export class DownloaderService {
  private readonly sharedDir =
    process.env.SHARED_DIRECTORY || "C:/temp/video-storage";

  public constructor(private readonly messagingService: MessagingService) {
    if (!existsSync(this.sharedDir)) {
      mkdirSync(this.sharedDir, { recursive: true });
      console.log(`[Downloader] Директория создана: ${this.sharedDir}`);
    }
  }

  public async downloader(data: VideoDownloadedEvent) {
    const { videoId, videoUrl, videoContainer, ownerId } = data;

    let videoUrll = "dd";
    if (videoUrl.includes("selcloud.ru")) {
      const projectId = "e0172c01-f6f7-4fe9-adec-85b5e0c54266";
      videoUrll = videoUrl.replace(
        "s3.ru-1.storage.selcloud.ru/egor",
        `${projectId}.selstorage.ru`,
      );
    }
    const response = await axios({
      url: videoUrll,
      method: "GET",
      responseType: "stream",
    });

    const contentType = response.headers["content-type"];

    if (!contentType) console.log("не верный contentType");

    const outputPath = join(this.sharedDir, `${videoId}.${videoContainer}`);

    const writer = createWriteStream(outputPath);

    response.data.pipe(writer);

    await new Promise<void>((resolve, reject) => {
      writer.on("finish", resolve);

      writer.on("error", reject);
    });

    await this.messagingService.encoder({
      videoId,
      location: outputPath,
      videoContainer,
      ownerId,
    });
  }
}
