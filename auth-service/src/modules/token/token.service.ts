import { ms, StringValue } from '@/shared/utils/ms.util';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AllConfigs } from '@trash-streamers/common';
import { JwtPayload } from '../auth/interfaces/jwt.interface';

@Injectable()
export class TokenService {

    private readonly JWT_ACCESS_TOKEN_TTL: StringValue
    private readonly JWT_REFRESH_TOKEN_TTL: StringValue

    public constructor(
        private readonly configService: ConfigService<AllConfigs>,
        private readonly jwtService: JwtService,
    ) {
        this.JWT_ACCESS_TOKEN_TTL = this.configService.get('jwt.accessTtl', {
            infer: true
        })
        this.JWT_REFRESH_TOKEN_TTL = this.configService.get('jwt.refreshTtl', {
            infer: true
        })
    }

    public async generateTokens(userId: string) {
        const payload: JwtPayload = {
            id: userId
        }

        const refreshTokenExpires = new Date(
            Date.now() + ms(this.JWT_REFRESH_TOKEN_TTL)
        )

        const accessToken = await this.jwtService.signAsync(payload, {
            expiresIn: this.JWT_ACCESS_TOKEN_TTL
        })

        const refreshToken = await this.jwtService.signAsync(payload, {
            expiresIn: this.JWT_REFRESH_TOKEN_TTL
        })

        return {
            accessToken,
            refreshToken,
            refreshTokenExpires
        }
    }
}
