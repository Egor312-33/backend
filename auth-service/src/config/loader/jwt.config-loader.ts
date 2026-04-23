import { ConfigService } from '@nestjs/config'

import { JwtModuleOptions } from '@nestjs/jwt'
import type { AllConfigs } from '@trash-streamers/common'

export function getJwtConfig(
    configService: ConfigService<AllConfigs>
): JwtModuleOptions {
    return {
        secret: configService.get('jwt.secretKey', {
            infer: true
        }),
        signOptions: {
            algorithm: 'HS256'
        },
        verifyOptions: {
            algorithms: ['HS256'],
            ignoreExpiration: false
        }
    }
}
