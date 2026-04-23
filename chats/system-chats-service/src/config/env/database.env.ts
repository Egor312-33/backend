import { registerAs } from "@nestjs/config";

import {
  type DatabaseConfig,
  DatabaseValidator,
  validateEnv,
} from "@trash-streamers/common";
import { getVaultCache } from "../vault-secrets.loader";

export const databaseEnv = registerAs<DatabaseConfig>("database", () => {

  const configSource = {
    ...process.env,
    ...getVaultCache()
  };

  const validated = validateEnv(configSource, DatabaseValidator);

  return {
    user: validated.DATABASE_USER,
    password: validated.DATABASE_PASSWORD,
    host: validated.DATABASE_HOST,
    port: validated.DATABASE_PORT,
    name: validated.DATABASE_NAME,
  };
});
