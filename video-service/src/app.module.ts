import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { databaseEnv, grpcEnv } from './config'
import { rmqEnv } from './config/env/rmq.env'
import { MessagingModule } from './infrastructure/messaging/messaging.module'
import { PrismaModule } from './infrastructure/prisma/prisma.module'
import { RmqModule } from './infrastructure/rmq/rmq.module'
import { VideoModule } from './modules/video/video.module'

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			envFilePath: [
				`.env.${process.env.NODE_ENV}.local`,
				`.env.${process.env.NODE_ENV}`,
				'.env'
			],
			load: [rmqEnv, databaseEnv, grpcEnv]
		}),
		RmqModule,
		PrismaModule,
		VideoModule,
		MessagingModule
	]
})
export class AppModule {}
