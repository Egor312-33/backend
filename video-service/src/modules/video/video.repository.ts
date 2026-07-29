import { Injectable } from '@nestjs/common'
import { applyFieldMask } from '@trash-streamers/common'
import type { VideoCreatedEvent, VideoEncodingFinishedEvent } from '@trash-streamers/contracts'
import type { UpdateSettingsVideoRequest } from '@trash-streamers/contracts/dist/gen/ts/video'
import { type Access, Status, type Video } from 'prisma/generated/client'
import type { VideoGetPayload, VideoUpdateInput, VideoWhereInput } from 'prisma/generated/models'
import { PrismaService } from 'src/infrastructure/prisma/prisma.service'

type VideoWithCategories = VideoGetPayload<{
	include: { categories: true }
}>

@Injectable()
export class VideoRepository {
	public constructor(private readonly prismaService: PrismaService) {}

	public async createVideo(data: VideoCreatedEvent): Promise<Video> {
		return this.prismaService.video.create({
			data: {
				id: data.videoId,
				slug: data.slug,
				title: data.title,
				ownerId: data.ownerId
			}
		})
	}

	public async markAsProcessing(videoId: string, fileKey: string) {
		return this.prismaService.video.update({
			where: { id: videoId },
			data: {
				status: Status.PROCESSING,
				path: fileKey
			}
		})
	}

	public async findById(videoId: string): Promise<Video | null> {
		return this.prismaService.video.findUnique({
			where: {
				id: videoId
			}
		})
	}

	public async encodingFinished(data: VideoEncodingFinishedEvent): Promise<Video> {
		return this.prismaService.video.update({
			where: {
				id: data.videoId,
				ownerId: data.ownerId
			},
			data: { path: data.path, status: Status.READY }
		})
	}

	public async getAllVideosOwner(ownerId: string): Promise<Video[] | null> {
		return this.prismaService.video.findMany({
			where: {
				ownerId: ownerId,
				status: Status.READY
			}
		})
	}

	public async findBySlug(slug: string, access: Access): Promise<VideoWithCategories | null> {
		return this.prismaService.video.findUnique({
			where: {
				slug,
				access
			},
			include: {
				categories: true
			}
		})
	}

	public async findBySlugUser(slug: string, ownerId: string): Promise<VideoWithCategories | null> {
		return this.prismaService.video.findUnique({
			where: {
				slug,
				ownerId
			},
			include: {
				categories: true
			}
		})
	}

	public async updateVideo(data: UpdateSettingsVideoRequest): Promise<VideoWithCategories | null> {
		const paths = data.updateMask.paths
		const updateData = applyFieldMask(data.video, paths)

		return this.prismaService.video.update({
			where: {
				slug: data.slug,
				ownerId: data.ownerId
			},
			data: {
				...(updateData as VideoUpdateInput),
				categories: {
					deleteMany: {
						categoryId: { notIn: data.categoryIds }
					},
					createMany: {
						data: data.categoryIds.map(id => ({ categoryId: id })),
						skipDuplicates: true
					}
				}
			},
			include: {
				categories: true
			}
		})
	}

	public findBySearchTermFilter(searchTerm: string): VideoWhereInput {
		return {
			OR: [
				{
					title: {
						contains: searchTerm,
						mode: 'insensitive'
					}
				},
				{
					ownerId: {
						contains: searchTerm,
						mode: 'insensitive'
					}
				}
			]
		}
	}

	public async findAllFilterVideos(
		take: number,
		skip: number,
		whereClause: VideoWhereInput
	): Promise<VideoWithCategories[]> {
		const videos = await this.prismaService.video.findMany({
			take: take ?? 12,
			skip: skip ?? 0,
			where: {
				status: Status.READY,
				...whereClause
			},
			include: {
				categories: true
			},
			orderBy: {
				createdAt: 'desc'
			}
		})

		return videos
	}
}
