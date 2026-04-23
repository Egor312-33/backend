import { Module } from '@nestjs/common'
import { MessagingModule } from 'src/infrastructure/messaging/messaging.module'
import { RmqModule } from 'src/infrastructure/rmq/rmq.module'
import { StorageModule } from 'src/infrastructure/storage/storage.module'

import { MediaController } from './media.controller'
import { MediaService } from './media.service'

@Module({
	imports: [MessagingModule, StorageModule, RmqModule],
	controllers: [MediaController],
	providers: [MediaService]
})
export class MediaModule {}
