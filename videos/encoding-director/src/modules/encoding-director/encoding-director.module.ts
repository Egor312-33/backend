import { Module } from "@nestjs/common";
import { EncodingDirectorService } from "./encoding-director.service";
import { EncodingDirectorController } from "./encoding-director.controller";
import { MessagingModule } from "src/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule],
  controllers: [EncodingDirectorController],
  providers: [EncodingDirectorService],
})
export class EncodingDirectorModule {}
