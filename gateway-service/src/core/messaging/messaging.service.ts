import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import {
  CommentCreatedEvent,
  CommentDeletedEvent,
} from "@trash-streamers/contracts/dist/gen/ts/comments";

@Injectable()
export class MessagingService {
  public constructor(
    @Inject("COMMENTS_CLIENT") private readonly commentsClient: ClientProxy,
  ) {}

  public commentCreated(data: CommentCreatedEvent) {
    return this.commentsClient.emit(CommentCreatedEvent.$type, data);
  }

  public commentDeleted(data: CommentDeletedEvent) {
    return this.commentsClient.emit(CommentDeletedEvent.$type, data);
  }
}
