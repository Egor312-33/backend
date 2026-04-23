import { Inject, Injectable } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import type { VideoDownloadedEvent } from '@trash-streamers/contracts'

@Injectable()
export class MessagingService {
	public constructor(
		@Inject('DOWNLOADER_CLIENT') private readonly client: ClientProxy
	) {}

	public async videoDownloaded(data: VideoDownloadedEvent) {
		return this.client.emit('video.video.downloaded', data)
	}
}
