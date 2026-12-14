import { Controller } from '@nestjs/common';
import { GrpcMethod, Payload } from '@nestjs/microservices';
import type {
  Comment,
  DeleteCommentResponse,
  GetCommentsResponse,
} from '@trash-streamers/contracts/dist/gen/ts/comments';
import {
  createCommentSchema,
  deleteCommentSchema,
  getCommentsSchema,
} from './comments.schemas';
import type {
  CreateCommentInput,
  DeleteCommentInput,
  GetCommentsInput,
} from './comments.schemas';
import { CommentsService } from './comments.service';
import { ZodValidationPipe } from './zod-validation.pipe';

@Controller()
export class CommentsController {
  public constructor(private readonly commentsService: CommentsService) {}

  @GrpcMethod('CommentService', 'GetComments')
  public getComments(
    @Payload(new ZodValidationPipe(getCommentsSchema)) data: GetCommentsInput,
  ): Promise<GetCommentsResponse> {
    return this.commentsService.getComments(data);
  }

  @GrpcMethod('CommentService', 'CreateComment')
  public createComment(
    @Payload(new ZodValidationPipe(createCommentSchema))
    data: CreateCommentInput,
  ): Promise<Comment> {
    return this.commentsService.createComment(data);
  }

  @GrpcMethod('CommentService', 'DeleteComment')
  public deleteComment(
    @Payload(new ZodValidationPipe(deleteCommentSchema))
    data: DeleteCommentInput,
  ): Promise<DeleteCommentResponse> {
    return this.commentsService.deleteComment(data);
  }
}
