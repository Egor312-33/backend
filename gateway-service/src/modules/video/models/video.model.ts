import { ObjectType, Field, ID } from "@nestjs/graphql";

import {
  Access,
  Status,
  Video,
  VideoCategory,
} from "@trash-streamers/contracts/dist/gen/ts/video";
import { VideoCategoryModel } from "./video-category.model";
import { AccessEnum, StatusEnum } from "src/shared/enums";
import { IsEnum } from "class-validator";

@ObjectType()
export class VideoModel implements Video {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  ownerId: string;

  @Field(() => String)
  title: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => AccessEnum)
  @IsEnum(AccessEnum)
  public access: Access;

  @Field(() => StatusEnum)
  @IsEnum(StatusEnum)
  status: Status;

  @Field(() => String)
  slug: string;

  @Field(() => String, { nullable: true })
  thumbnailUrl?: string;

  @Field(() => Number, { nullable: true })
  durationSeconds?: number;

  @Field(() => String, { nullable: true })
  path?: string;

  @Field(() => [VideoCategoryModel])
  categories: VideoCategory[];

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
