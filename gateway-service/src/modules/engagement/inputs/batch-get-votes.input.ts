import { Field, ID, InputType } from "@nestjs/graphql";
import { ArrayMaxSize, IsArray, IsEnum, Matches } from "class-validator";

import type { TargetType } from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { EngagementTargetTypeEnum } from "src/shared/enums";

@InputType()
export class BatchGetVotesInput {
  @Field(() => EngagementTargetTypeEnum)
  @IsEnum(EngagementTargetTypeEnum)
  public targetType: TargetType;

  @Field(() => [ID])
  @IsArray()
  @ArrayMaxSize(1000)
  @Matches(/^[A-Za-z0-9_-]{21}$/, { each: true, message: "Invalid target id" })
  public targetIds: string[];
}
