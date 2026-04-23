import { Field, ID, ObjectType } from "@nestjs/graphql";
import type { VideoCategory } from "@trash-streamers/contracts/dist/gen/ts/video";

@ObjectType()
export class VideoCategoryModel implements VideoCategory {
  @Field(() => ID)
  id: string;
}
