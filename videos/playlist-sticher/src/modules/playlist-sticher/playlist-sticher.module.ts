import { Module } from "@nestjs/common";
import { PlaylistSticherService } from "./playlist-sticher.service";
import { PlaylistSticherController } from "./playlist-sticher.controller";
import { MessagingModule } from "src/infrastructure/messaging/messaging.module";
import { StorageModule } from "src/infrastructure/storage/storage.module";

@Module({
  imports: [MessagingModule, StorageModule],
  controllers: [PlaylistSticherController],
  providers: [PlaylistSticherService],
})
export class PlaylistSticherModule {}
