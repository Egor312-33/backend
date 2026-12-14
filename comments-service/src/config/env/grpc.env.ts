import { registerAs } from '@nestjs/config'

import { type GrpcConfig, GrpcValidator, validateEnv } from '@trash-streamers/common'

export const grpcEnv = registerAs<GrpcConfig>('grpc', () => {
    validateEnv(process.env, GrpcValidator)

    return {
        host: process.env.GRPC_HOST,
        port: parseInt(process.env.GRPC_PORT)
    }
})
