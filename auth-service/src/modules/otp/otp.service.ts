import { RedisService } from '@/infrastructure/redis/redis.service';
import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { RpcStatus } from '@trash-streamers/common';
import { createHash } from 'node:crypto';
import { generateCode } from 'patcode'
import { TokenService } from '../token/token.service';
import { SessionService } from '../session/session.service';
import { AuthType } from '@trash-streamers/contracts/dist/gen/ts/auth';

@Injectable()
export class OtpService {

    public constructor(
        private readonly redisService: RedisService,
        private readonly tokenService: TokenService,
        private readonly sessionService: SessionService
    ) { }

    public async send(identifier: string, type: AuthType) {
        const { code, hash } = this.generateCode()

        await this.redisService.set(
            `otp:${type}:${identifier}`,
            hash,
            'EX',
            300
        )

        return { code, hash }
    }

    public async verify(
        identifier: string,
        code: string,
        type: AuthType,
        userId: string
    ) {
        const storedHash = await this.redisService.get(
            `otp:${type}:${identifier}`
        )

        if (!storedHash) {

            throw new RpcException({
                code: RpcStatus.NOT_FOUND,
                details: 'Invalid or expired code'
            })
        }

        const incomingHash = createHash('sha256').update(code).digest('hex')

        if (storedHash !== incomingHash) {

            throw new RpcException({
                code: RpcStatus.NOT_FOUND,
                details: 'Invalid or expired code'
            })
        }

        await this.redisService.del(`otp:${type}:${identifier}`)
        const tokens = await this.tokenService.generateTokens(userId);

        await this.sessionService.create(userId, tokens.refreshToken);

        return tokens;
    }

    public async refresh(userId: string, oldRefreshToken: string) {

        await this.sessionService.validationCheck(
            userId,
            oldRefreshToken
        );

        const tokens = await this.tokenService.generateTokens(userId);
        await this.sessionService.delete(`session:${userId}:${oldRefreshToken}`);

        await this.sessionService.create(userId, tokens.refreshToken);

        return tokens
    }
    private generateCode() {
        const code = generateCode()
        const hash = createHash('sha256').update(code).digest('hex')

        return { code, hash }
    }
}