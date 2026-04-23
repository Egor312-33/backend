import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'
import type { AllConfigs } from '@trash-streamers/common'

import { MessagingService } from './messaging.service'

@Module({
	imports: [
		ClientsModule.registerAsync([
			{
				name: 'USERS_CLIENT',
				useFactory: (configService: ConfigService<AllConfigs>) => ({
					transport: Transport.RMQ,
					options: {
						urls: [
							configService.get<string>('rmq.url', {
								infer: true
							})
						],
						queue: 'users_queue',
						queueOptions: {
							durable: true
						}
					}
				}),
				inject: [ConfigService]
			},
			{
				name: 'VIDEO_CLIENT',
				useFactory: (configService: ConfigService<AllConfigs>) => ({
					transport: Transport.RMQ,
					options: {
						urls: [
							configService.getOrThrow<string>('rmq.url', {
								infer: true
							})
						],
						queue: 'video_queue',
						queueOptions: { durable: true }
					}
				}),
				inject: [ConfigService]
			}
		])
	],
	providers: [MessagingService],
	exports: [MessagingService]
})
export class MessagingModule {}
