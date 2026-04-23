import type {
  EncodingArtifact,
  VideoContainer,
} from "@trash-streamers/contracts";

export interface EncodeVideoActionPayload {
  readonly videoId: string;
  readonly location: string;
  readonly videoContainer: VideoContainer;
  readonly encoding: EncodingArtifact;
}

export interface TranscodeVideoPayload {
  readonly location: string;
  readonly outputPath: string;
  readonly encoding: EncodingArtifact;
  readonly redisProgressKey: string;
}

export interface GeneratePreviewPayload {
  readonly location: string;
  readonly outputPath: string;
  readonly encoding: EncodingArtifact;
}

export interface GenerateThumbnailsPayload {
  readonly location: string;
  readonly outputPath: string;
  readonly videoId: string;
  readonly encoding: EncodingArtifact;
}

export interface FfmpegProgressEvent {
  readonly frames: number;
  readonly currentFps: number;
  readonly currentKbps: number;
  readonly targetSize: number;
  readonly timemark: string;
  readonly percent?: number | undefined;
}
