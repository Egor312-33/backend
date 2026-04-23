import { registerAs } from '@nestjs/config'
import { type RedisConfig, RedisValidator, validateEnv } from '@trash-streamers/common'

export const redisEnv = registerAs<RedisConfig>('redis', () => {
    const validated = validateEnv(process.env, RedisValidator)

    return {
        user: validated.REDIS_USER,
        password: validated.REDIS_PASSWORD,
        host: validated.REDIS_HOST,
        port: validated.REDIS_PORT,
        db: validated.REDIS_DB
    }
})
