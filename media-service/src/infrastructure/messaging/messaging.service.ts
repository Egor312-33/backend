import { Inject, Injectable } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import type {
	AvatarRequestedEvent,
	VideoCreatedEvent
} from '@trash-streamers/contracts'

@Injectable()
export class MessagingService {
	public constructor(
		@Inject('USERS_CLIENT') private readonly usersClient: ClientProxy,
		@Inject('VIDEO_CLIENT') private readonly videoClient: ClientProxy
	) {}

	public async avatarRequested(data: AvatarRequestedEvent) {
		return this.usersClient.emit('media.avatar.requested', data)
	}

	public async videoCreated(data: VideoCreatedEvent) {
		return this.videoClient.emit('media.video.created', data)
	}
}
