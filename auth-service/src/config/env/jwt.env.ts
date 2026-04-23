import { registerAs } from '@nestjs/config'
import { type JwtConfig, JwtValidator, validateEnv } from '@trash-streamers/common'

export const jwtEnv = registerAs<JwtConfig>('jwt', () => {
    const validated = validateEnv(process.env, JwtValidator)

    return {
        secretKey: validated.JWT_SECRET_KEY,
        accessTtl: validated.JWT_ACCESS_TTL,
        refreshTtl: validated.JWT_REFRESH_TTL
    }
})
