import { Module } from "@nestjs/common";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { ConfigModule } from "@nestjs/config";
import { databaseEnv, grpcEnv } from "./config";
import { CategoryModule } from "./modules/category/category.module";
import { MessagingModule } from './infrastructure/messaging/messaging.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env",
      ],
      load: [databaseEnv, grpcEnv],
    }),
    PrismaModule,
    CategoryModule,
    MessagingModule,
  ],
})
export class AppModule {}
