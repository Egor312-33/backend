import { Injectable } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class SystemChatsService {
    public readonly pubSub = new PubSub();
}
