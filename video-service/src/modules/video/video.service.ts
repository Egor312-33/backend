import { Injectable, Logger } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { applyFieldMask, RpcStatus, toTimestamp } from '@trash-streamers/common'
import type { VideoCreatedEvent, VideoEncodingFinishedEvent } from '@trash-streamers/contracts'
import type {
	ConfirmVideoUploadRequest,
	FindAllFilterVideosRequest,
	FindAllFilterVideosResponse,
	GetAllVideosOwnerRequest,
	GetPublicVideoBySlugRequest,
	GetSettingVideoBySlugRequest,
	UpdateSettingsVideoRequest,
	Video
} from '@trash-streamers/contracts/dist/gen/ts/video'
import { Access, Status } from '@trash-streamers/contracts/dist/gen/ts/video'
import { MessagingService } from 'src/infrastructure/messaging/messaging.service'

import { VideoRepository } from './video.repository'

@Injectable()
export class VideoService {
	private readonly logger = new Logger(VideoService.name)

	public constructor(
		private readonly videoRepository: VideoRepository,
		private readonly messagingService: MessagingService
	) {}

	public async createInitialVideoRecord(data: VideoCreatedEvent) {
		return this.videoRepository.createVideo(data)
	}

	public async confirmVideoUpload(data: ConfirmVideoUploadRequest) {
		const { videoId, fileKey, contentType, ownerId } = data

		const videoContainer = contentType.split('/')[1] || 'mp4'

		const videoUrl = `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET_NAME}/${fileKey}`

		await this.videoRepository.markAsProcessing(videoId, fileKey)

		await this.messagingService.videoDownloaded({
			videoId,
			videoUrl,
			videoContainer,
			ownerId
		})

		return { success: true }
	}

	public async videoEncodingFinished(data: VideoEncodingFinishedEvent) {
		const { videoId } = data

		const video = await this.videoRepository.findById(videoId)

		if (!video) {
			this.logger.error({ message: 'Video not found', videoId })
		}

		this.videoRepository.encodingFinished(data)

		return true
	}

	public async getAllVideosOwner(data: GetAllVideosOwnerRequest) {
		const { ownerId, selectMask } = data

		const videos = await this.videoRepository.getAllVideosOwner(ownerId)

		if (!videos) return { videos: [] }

		const result = videos.map(video => {
			const fullVideo = {
				...video,
				access: video.access as Access,
				status: video.status as Status
			}

			return applyFieldMask(fullVideo, selectMask.paths) as Video
		})
		return {
			videos: result
		}
	}

	public async getPublicVideoBySlug(data: GetPublicVideoBySlugRequest) {
		const { slug, selectMask } = data

		const video = await this.videoRepository.findBySlug(slug, Access.PUBLIC)

		if (!video)
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				details: 'Video not found'
			})

		const fullVideo = {
			...video,
			access: video.access as Access,
			status: video.status as Status,
			categories: video.categories.map(cat => ({
				id: cat.categoryId
			}))
		}
		const result = applyFieldMask(fullVideo, selectMask.paths)

		return {
			video: result as Video
		}
	}

	public async getSettingVideoBySlug(data: GetSettingVideoBySlugRequest) {
		const { slug, ownerId, selectMask } = data

		const video = await this.videoRepository.findBySlugUser(slug, ownerId)

		console.log(video)
		if (!video)
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				details: 'Video not found or does not belong to the current user'
			})

		const fullVideo = {
			...video,
			access: video.access as Access,
			status: video.status as Status,
			categories: video.categories.map(cat => ({
				id: cat.categoryId
			}))
		}

		const result = applyFieldMask(fullVideo, selectMask.paths)

		return {
			video: result as Video
		}
	}

	public async updateSettingsVideo(data: UpdateSettingsVideoRequest) {
		const video = await this.videoRepository.updateVideo(data)

		if (!video)
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				details: 'Video not found or does not belong to the current user'
			})

		return {
			video: {
				...video,
				updatedAt: toTimestamp(video.updatedAt) as any,
				createdAt: toTimestamp(video.createdAt) as any,
				access: video.access as Access,
				status: video.status as Status,
				categories: video.categories.map(cat => ({
					id: cat.categoryId
				}))
			}
		}
	}
	public async findAllFilterVideos(data: FindAllFilterVideosRequest): Promise<FindAllFilterVideosResponse> {
		const { take, skip, searchTerm, selectMask } = data

		const whereClause = searchTerm ? this.videoRepository.findBySearchTermFilter(searchTerm) : undefined

		const videos = await this.videoRepository.findAllFilterVideos(take ?? 12, skip ?? 0, whereClause)

		const result = videos.map(video => {
			const fullVideo = {
				...video,
				updatedAt: toTimestamp(video.updatedAt) as any,
				createdAt: toTimestamp(video.createdAt) as any,
				access: video.access as Access,
				status: video.status as Status,
				categories: video.categories.map(cat => ({
					id: cat.categoryId
				}))
			}

			return applyFieldMask(fullVideo, selectMask.paths) as undefined as Video
		})

		return { videos: result }
	}
}
