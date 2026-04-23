import { RedisService } from '@/infrastructure/redis/redis.service';
import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { RpcStatus } from '@trash-streamers/common';

@Injectable()
export class SessionService {

    public constructor(
        private readonly redisService: RedisService,
    ) { }

    public async validationCheck(userId: string, token: string) {
        const exists = await this.redisService.get(`session:${userId}:${token}`);
        if (!exists)
            throw new RpcException({
                code: RpcStatus.UNAUTHENTICATED,
                details: "Invalid Session"
            })
    }

    public async create(userId: string, token: string) {
        await this.redisService.set(
            `session:${userId}:${token}`,
            'active',
            'EX',
            30 * 24 * 60 * 60
        );
    }

    public async delete(key: string) {
        await this.redisService.del(key);
    }
}
