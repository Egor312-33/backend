import { Field, InputType } from "@nestjs/graphql";
import { IsEnum } from "class-validator";

import type { RatingType } from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { RatingTypeEnum } from "src/shared/enums";
import { EngagementTargetInput } from "./engagement-target.input";

@InputType()
export class SetRatingInput extends EngagementTargetInput {
  @Field(() => RatingTypeEnum)
  @IsEnum(RatingTypeEnum)
  public rating: RatingType;
}
