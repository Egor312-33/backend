import { Module } from "@nestjs/common";
import { CategoryService } from "./category.service";
import { CategoryController } from "./category.controller";
import { CategoryRepository } from "./category.repository";
import { MessagingModule } from "@/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule],
  controllers: [CategoryController],
  providers: [CategoryService, CategoryRepository],
})
export class CategoryModule {}
