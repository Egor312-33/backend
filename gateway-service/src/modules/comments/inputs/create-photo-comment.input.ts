import { Field, ID, InputType } from "@nestjs/graphql";
import {
  IsEnum,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

import type { TargetType } from "@trash-streamers/contracts/dist/gen/ts/comments";
import { CommentTargetTypeEnum } from "src/shared/enums";

@InputType()
export class CreatePhotoCommentInput {
  @Field(() => CommentTargetTypeEnum)
  @IsEnum(CommentTargetTypeEnum)
  public targetType: TargetType;

  @Field(() => ID, { description: "ID of the CMS photo" })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{21}$/, { message: "Invalid photo id" })
  public photoId: string;

  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  public text: string;
}
