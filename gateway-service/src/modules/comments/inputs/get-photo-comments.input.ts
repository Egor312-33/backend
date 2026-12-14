import { Field, ID, InputType, Int } from "@nestjs/graphql";
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from "class-validator";
import { CommentTargetTypeEnum } from "src/shared/enums";
import type { TargetType } from "@trash-streamers/contracts/dist/gen/ts/comments";

@InputType()
export class GetPhotoCommentsInput {
  @Field(() => CommentTargetTypeEnum)
  @IsEnum(CommentTargetTypeEnum)
  public targetType: TargetType;

  @Field(() => ID, { description: "ID of the CMS photo" })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{21}$/, { message: "Invalid photo id" })
  public photoId: string;

  @Field(() => Int, {
    description: "Page size (1-100), the service default is used if omitted",
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  public pageSize?: number;

  @Field(() => String, {
    description:
      "Token from nextPageToken of the previous page, omit for the first page",
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{1,100}$/, { message: "Invalid page token" })
  public pageToken?: string;
}
