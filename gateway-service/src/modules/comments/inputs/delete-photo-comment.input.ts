import { Field, ID, InputType } from "@nestjs/graphql";
import { IsEnum, IsString, IsUUID, Matches } from "class-validator";

import type { TargetType } from "@trash-streamers/contracts/dist/gen/ts/comments";
import { CommentTargetTypeEnum } from "src/shared/enums";

@InputType()
export class DeletePhotoCommentInput {
  @Field(() => ID)
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{21}$/, {
    message: "Invalid comment id",
  })
  public commentId: string;
  @Field(() => CommentTargetTypeEnum)
  @IsEnum(CommentTargetTypeEnum)
  public targetType: TargetType;
}
