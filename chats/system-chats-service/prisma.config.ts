import { vaultSecretsLoader } from "@/config";

import { defineConfig } from "prisma/config";



const getPrismaConfig = async () => {
  const secrets = await vaultSecretsLoader();

  return defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
      path: "prisma/migrations",
    },
    datasource: {

      url: secrets.DATABASE_URI,
    },
  });
};

export default getPrismaConfig();