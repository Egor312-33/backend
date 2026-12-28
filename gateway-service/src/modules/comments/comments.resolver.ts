import { UseGuards } from "@nestjs/common";
import {
  Args,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from "@nestjs/graphql";

import { Authorized, Protected } from "src/shared/decorators";
import { OptionalJwtAuthGuard } from "src/shared/guards";
import { UserModel } from "../users/models/user.model";
import { CommentsClientGrpc } from "./comments.grpc";
import { CreatePhotoCommentInput } from "./inputs/create-photo-comment.input";
import { CommentModel } from "./models/comment.model";
import {
  type Comment,
  GetCommentsResponse,
} from "@trash-streamers/contracts/dist/gen/ts/comments";
import { Loaders } from "src/shared/decorators/loaders.decorator";
import type { LoadersContext } from "../dataloader/loaders.service";
import { GetPhotoCommentsInput } from "./inputs/get-photo-comments.input";
import { PhotoCommentsModel } from "./models/photo-comments.model";
import { DeletePhotoCommentInput } from "./inputs/delete-photo-comment.input";
import { MessagingService } from "src/core/messaging/messaging.service";
import { nanoid } from "nanoid";
import { VotesModel } from "../engagement/models/votes.model";

@Resolver(() => CommentModel)
export class CommentsResolver {
  public constructor(
    private readonly commentsClient: CommentsClientGrpc,
    private readonly messagingService: MessagingService,
  ) {}

  @ResolveField(() => UserModel, { name: "author", nullable: true })
  public author(
    @Parent() comment: CommentModel,
    @Loaders() loaders: LoadersContext,
  ) {
    return loaders.users.load(comment.userId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => PhotoCommentsModel, { name: "getPhotoComments" })
  public async getPhotoComments(
    @Args("input") input: GetPhotoCommentsInput,
    @Authorized() user: UserModel | null,
  ): Promise<GetCommentsResponse> {
    const response = await this.commentsClient.call("getComments", {
      targetType: input.targetType,
      targetId: input.photoId,
      userId: user?.id ?? "",
      pageSize: input.pageSize ?? 0,
      pageToken: input.pageToken ?? "",
    });

    return {
      comments: response.comments.map((c) => ({
        ...c,
      })),
      nextPageToken: response.nextPageToken,
    };
  }

  @Protected()
  @Mutation(() => CommentModel, { name: "createPhotoComment" })
  public async createPhotoComment(
    @Args("input") input: CreatePhotoCommentInput,
    @Authorized() user: UserModel,
  ): Promise<Comment> {
    const payload = {
      commentId: nanoid(),
      targetType: input.targetType,
      targetId: input.photoId,
      userId: user.id,
      text: input.text,
      parentId: "",
    };

    console.log("[CREATE COMMENT] payload:", payload);

    try {
      const result = await this.commentsClient.call("createComment", payload);

      console.log("[CREATE COMMENT] success:", result);

      return result;
    } catch (error) {
      console.error("[CREATE COMMENT] gRPC error:", error);
      throw error;
    }
  }
  @Protected()
  @Mutation(() => Boolean, { name: "deletePhotoComment" })
  public async deletePhotoComment(
    @Args("input") input: DeletePhotoCommentInput,
    @Authorized() user: UserModel,
  ): Promise<boolean> {
    const { deleted } = await this.commentsClient.call("deleteComment", {
      commentId: input.commentId,
      targetType: input.targetType,
      userId: user.id,
    });

    return deleted;
  }

  @ResolveField(() => VotesModel, { name: "votes", nullable: true })
  public async votes(
    @Parent() comment: CommentModel,
    @Authorized() user: UserModel | null,
    @Loaders() loaders: LoadersContext,
  ) {
    const item = await loaders.commentVotes(user?.id).load(comment.id);
    return item?.votes ?? null;
  }
}
