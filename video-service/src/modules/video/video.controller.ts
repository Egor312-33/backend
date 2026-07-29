import { Controller, Logger } from '@nestjs/common'
import { Ctx, EventPattern, GrpcMethod, Payload, RmqContext } from '@nestjs/microservices'
import type { VideoCreatedEvent, VideoEncodingFinishedEvent } from '@trash-streamers/contracts'
import type {
	ConfirmVideoUploadRequest,
	ConfirmVideoUploadResponse,
	FindAllFilterVideosRequest,
	FindAllFilterVideosResponse,
	GetAllVideosOwnerRequest,
	GetAllVideosOwnerResponse,
	GetPublicVideoBySlugRequest,
	GetPublicVideoBySlugResponce,
	GetSettingVideoBySlugRequest,
	GetSettingVideoBySlugResponce,
	UpdateSettingsVideoRequest,
	UpdateSettingsVideoResponse
} from '@trash-streamers/contracts/dist/gen/ts/video'
import { RmqService } from 'src/infrastructure/rmq/rmq.service'

import { VideoService } from './video.service'

@Controller()
export class VideoController {
	private readonly logger = new Logger(VideoController.name)
	constructor(
		private readonly videoService: VideoService,
		private readonly rmqService: RmqService
	) {}

	@EventPattern('media.video.created')
	public async handleVideoCreated(@Payload() data: VideoCreatedEvent, @Ctx() ctx: RmqContext) {
		const event = 'media.video.created'

		try {
			await this.videoService.createInitialVideoRecord(data)

			this.rmqService.ack(ctx, event)
		} catch (error) {
			this.logger.error('Avatar processing error: ', error.message ?? error)

			this.rmqService.nack(ctx, event)

			throw error
		}
	}

	@GrpcMethod('VideoService', 'ConfirmVideoUpload')
	public async getVideoUploadTicket(data: ConfirmVideoUploadRequest): Promise<ConfirmVideoUploadResponse> {
		return await this.videoService.confirmVideoUpload(data)
	}

	@EventPattern('playlist.sticher.video.encoding.finished')
	public async videoEncodingFinished(@Payload() data: VideoEncodingFinishedEvent, @Ctx() ctx: RmqContext) {
		const event = 'playlist.sticher.video.encoding.finished'

		try {
			await this.videoService.videoEncodingFinished(data)

			this.rmqService.ack(ctx, event)
		} catch (error) {
			this.logger.error('Encoding finished processing error: ', error.message ?? error)

			this.rmqService.nack(ctx, event)

			throw error
		}
	}

	@GrpcMethod('VideoService', 'getAllVideosOwner')
	public async getAllVideosOwner(data: GetAllVideosOwnerRequest): Promise<GetAllVideosOwnerResponse> {
		return await this.videoService.getAllVideosOwner(data)
	}

	@GrpcMethod('VideoService', 'getPublicVideoBySlug')
	public async getPublicVideoBySlug(data: GetPublicVideoBySlugRequest): Promise<GetPublicVideoBySlugResponce> {
		return await this.videoService.getPublicVideoBySlug(data)
	}

	@GrpcMethod('VideoService', 'getSettingVideoBySlug')
	public async getSettingVideoBySlug(data: GetSettingVideoBySlugRequest): Promise<GetSettingVideoBySlugResponce> {
		return await this.videoService.getSettingVideoBySlug(data)
	}

	@GrpcMethod('VideoService', 'updateSettingsVideo')
	public async updateSettingsVideo(data: UpdateSettingsVideoRequest): Promise<UpdateSettingsVideoResponse> {
		return await this.videoService.updateSettingsVideo(data)
	}

	@GrpcMethod('VideoService', 'findAllFilterVideos')
	public async findAllFilterVideos(data: FindAllFilterVideosRequest): Promise<FindAllFilterVideosResponse> {
		return await this.videoService.findAllFilterVideos(data)
	}
}
