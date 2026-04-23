import { Module } from '@nestjs/common'
import { MessagingModule } from 'src/infrastructure/messaging/messaging.module'
import { PrismaModule } from 'src/infrastructure/prisma/prisma.module'

import { VideoController } from './video.controller'
import { VideoRepository } from './video.repository'
import { VideoService } from './video.service'

@Module({
	imports: [PrismaModule, MessagingModule],
	controllers: [VideoController],
	providers: [VideoService, VideoRepository]
})
export class VideoModule {}
