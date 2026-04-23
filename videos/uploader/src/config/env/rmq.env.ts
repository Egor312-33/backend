import { registerAs } from "@nestjs/config";

import {
  type RmqConfig,
  RmqValidator,
  validateEnv,
} from "@trash-streamers/common";

export const rmqEnv = registerAs<RmqConfig>("rmq", () => {
  const validated = validateEnv(process.env, RmqValidator);

  return {
    url: validated.RMQ_URL,
  };
});
