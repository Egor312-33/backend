import { Injectable, Logger } from "@nestjs/common";
import type {
  VideoEncodingDirectorEvent,
  VideoEncodingRequestedEvent,
} from "@trash-streamers/contracts";
import { MessagingService } from "src/infrastructure/messaging/messaging.service";
import { ENCODING_ARTIFACTS } from "./encoding-artifacts";

@Injectable()
export class EncodingDirectorService {
  private readonly logger = new Logger(EncodingDirectorService.name);

  constructor(private readonly messagingService: MessagingService) {}

  public async encoding(data: VideoEncodingDirectorEvent) {
    const { videoId, location, videoContainer, ownerId } = data;

    const encodingArtifacts = ENCODING_ARTIFACTS;

    this.logger.debug({
      message: "Requesting video encodings...",
      videoId,
      ownerId,
      videoContainer,
      encodingArtifacts: encodingArtifacts.map((artifact) => artifact.id),
    });

    encodingArtifacts.forEach((artifact) => {
      const message: VideoEncodingRequestedEvent = {
        videoId,
        location,
        videoContainer,
        ownerId,
        encoding: artifact,
      };

      this.messagingService.encodingDirector(message);
    });
    this.logger.log({
      message: "Video encodings requested.",
      videoId,
      ownerId,
      encodingProfiles: encodingArtifacts.map((profile) => profile.id),
    });
  }
}
