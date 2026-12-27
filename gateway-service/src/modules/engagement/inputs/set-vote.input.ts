import { Field, ID, InputType } from "@nestjs/graphql";
import { IsEnum, Matches } from "class-validator";

import type {
  TargetType,
  VoteType,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { EngagementTargetTypeEnum, VoteTypeEnum } from "src/shared/enums";

@InputType()
export class SetVoteInput {
  @Field(() => EngagementTargetTypeEnum)
  @IsEnum(EngagementTargetTypeEnum)
  public targetType: TargetType;

  @Field(() => ID)
  @Matches(/^[A-Za-z0-9_-]{21}$/, { message: "Invalid target id" })
  public targetId: string;

  @Field(() => VoteTypeEnum)
  @IsEnum(VoteTypeEnum)
  public vote: VoteType;
}
