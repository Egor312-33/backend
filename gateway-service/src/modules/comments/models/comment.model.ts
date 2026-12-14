import { Field, ID, ObjectType } from "@nestjs/graphql";
import type { Comment } from "@trash-streamers/contracts/dist/gen/ts/comments";
import { IsBoolean, IsOptional, IsString } from "class-validator";

@ObjectType()
export class CommentModel implements Comment {
  @Field(() => ID, { description: "Unique identifier of the comment" })
  @IsString()
  public id: string;

  @Field(() => ID, { description: "ID of the user who wrote the comment" })
  @IsString()
  public userId: string;

  @Field(() => String, { description: "Comment text" })
  @IsString()
  public text: string;

  @Field(() => ID, {
    description: "ID of the parent comment, empty for top-level comments",
    nullable: true,
  })
  @IsOptional()
  @IsString()
  public parentId: string;

  @Field(() => Boolean, {
    description:
      "Flag indicating if the comment belongs to the current user (always false for anonymous)",
  })
  @IsBoolean()
  public isMine: boolean;

  @Field(() => Date, { description: "Comment creation date" })
  public createdAt: Date;
}
