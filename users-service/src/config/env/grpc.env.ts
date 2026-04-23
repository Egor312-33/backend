import { registerAs } from '@nestjs/config'
import { type GrpcConfig, GrpcValidator, validateEnv } from '@trash-streamers/common'

export const grpcEnv = registerAs<GrpcConfig>('grpc', () => {

    const validated = validateEnv(process.env, GrpcValidator);

    return {
        host: validated.GRPC_HOST,
        port: validated.GRPC_PORT,
        clients: {
            users: validated.AUTH_GRPC_URL
        }
    }
})
