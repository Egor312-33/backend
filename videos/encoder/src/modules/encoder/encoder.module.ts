import { Module } from "@nestjs/common";
import { EncoderService } from "./encoder.service";
import { EncoderController } from "./encoder.controller";
import { MessagingModule } from "src/infrastructure/messaging/messaging.module";

@Module({
  imports: [MessagingModule],
  controllers: [EncoderController],
  providers: [EncoderService],
})
export class EncoderModule {}
