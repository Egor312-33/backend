import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { RpcStatus, toTimestamp } from '@trash-streamers/common'
import type { AvatarDeleteEvent } from '@trash-streamers/contracts'
import {
	Folder,
	GetVideoUploadTicketRequest,
	UploadImageRequest
} from '@trash-streamers/contracts/dist/gen/ts/media'
import { nanoid } from 'nanoid'
import { basename, extname } from 'path'
import sharp from 'sharp'
import { MessagingService } from 'src/infrastructure/messaging/messaging.service'
import { StorageService } from 'src/infrastructure/storage/storage.service'

@Injectable()
export class MediaService {
	public constructor(
		private readonly storageService: StorageService,
		private readonly messagingService: MessagingService
	) {}

	public async uploadImage(data: UploadImageRequest) {
		if (!data.contentType.startsWith('image/')) {
			throw new RpcException({
				code: RpcStatus.INVALID_ARGUMENT,
				details: 'The provided file is not a valid image format.'
			})
		}

		const buffer = Buffer.from(data.data)

		let folderPath = 'others'
		if (data.folder === Folder.AVATAR) {
			folderPath = 'profiles'
		} else if (data.folder === Folder.CATEGORY) {
			folderPath = 'categories'
		}

		const s3Key = `${folderPath}/${data.fileName}.webp`
		const isAnimated = data.fileName?.toLowerCase().endsWith('.gif')

		const now = new Date()

		const processedBuffer = await sharp(buffer, { animated: isAnimated })
			.resize(data.resizeWidth || 512, data.resizeHeight || 512, {
				fit: 'cover',
				withoutEnlargement: true
			})
			.webp({ effort: 3 })
			.toBuffer()

		await this.storageService.upload(processedBuffer, s3Key, 'image/webp')

		if (data.folder === Folder.AVATAR) {
			await this.messagingService.avatarRequested({
				identifier: data.fileName,
				folder: data.folder,
				url: s3Key,
				updatedAt: now.toISOString()
			})
		}
		return {
			key: s3Key,
			updatedAt: toTimestamp(now) as any
		}
	}
	public async avatarDelete(data: AvatarDeleteEvent) {
		const { url } = data
		console.log('url', url)
		await this.storageService.remove(url)
	}

	public async getVideoUploadTicket(data: GetVideoUploadTicketRequest) {
		const { fileName, contentType, ownerId } = data

		console.log('data', ownerId)
		const videoId = nanoid()
		const slug = nanoid(10)

		const title = basename(fileName, extname(fileName))
		const s3Key = `videos/raw/${videoId}-${fileName}`

		const { url, key } = await this.storageService.getUploadPresignedUrl(
			s3Key,
			contentType
		)

		await this.messagingService.videoCreated({
			videoId,
			slug,
			title,
			ownerId
		})
		return {
			uploadUrl: url,
			fileKey: key,
			videoId: videoId
		}
	}
}
