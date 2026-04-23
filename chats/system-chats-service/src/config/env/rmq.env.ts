import { registerAs } from '@nestjs/config';


import { type RmqConfig, RmqValidator, validateEnv } from '@trash-streamers/common';
import { getVaultCache } from '../vault-secrets.loader';

export const rmqEnv = registerAs<RmqConfig>('rmq', () => {

    const configSource = {
        ...process.env,
        ...getVaultCache()
    };

    const validated = validateEnv(configSource, RmqValidator);
    return {
        url: validated.RMQ_URL
    }
})
