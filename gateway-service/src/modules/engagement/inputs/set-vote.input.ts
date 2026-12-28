import { Field, InputType } from "@nestjs/graphql";
import { IsEnum } from "class-validator";

import type { VoteType } from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { VoteTypeEnum } from "src/shared/enums";
import { EngagementTargetInput } from "./engagement-target.input";

@InputType()
export class SetVoteInput extends EngagementTargetInput {
  @Field(() => VoteTypeEnum)
  @IsEnum(VoteTypeEnum)
  public vote: VoteType;
}
