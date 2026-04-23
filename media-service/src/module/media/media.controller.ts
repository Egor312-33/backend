import { Controller, Logger } from '@nestjs/common'
import {
	Ctx,
	EventPattern,
	GrpcMethod,
	Payload,
	RmqContext
} from '@nestjs/microservices'
import type { AvatarDeleteEvent } from '@trash-streamers/contracts'
import type {
	GetVideoUploadTicketRequest,
	GetVideoUploadTicketResponse,
	UploadImageRequest,
	UploadImageResponse
} from '@trash-streamers/contracts/dist/gen/ts/media'
import { RmqService } from 'src/infrastructure/rmq/rmq.service'

import { MediaService } from './media.service'

@Controller()
export class MediaController {
	private readonly logger = new Logger(MediaController.name)

	constructor(
		private readonly mediaService: MediaService,
		private readonly rmqService: RmqService
	) {}

	@GrpcMethod('MediaService', 'UploadImage')
	public async uploadImage(
		data: UploadImageRequest
	): Promise<UploadImageResponse> {
		return await this.mediaService.uploadImage(data)
	}

	@EventPattern('users.delete.avatar')
	@EventPattern('category.delete.avatar')
	public async mediaAvatarRequested(
		@Payload() data: AvatarDeleteEvent,
		@Ctx() ctx: RmqContext
	) {
		const event = ctx.getPattern()

		try {
			await this.mediaService.avatarDelete(data)

			this.rmqService.ack(ctx, event)
		} catch (error) {
			this.logger.error(
				`Error processing ${event}: `,
				error.message ?? error
			)

			this.rmqService.nack(ctx, event)

			throw error
		}
	}

	@GrpcMethod('MediaService', 'GetVideoUploadTicket')
	public async getVideoUploadTicket(
		data: GetVideoUploadTicketRequest
	): Promise<GetVideoUploadTicketResponse> {
		return await this.mediaService.getVideoUploadTicket(data)
	}
}
