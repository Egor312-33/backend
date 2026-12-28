import { Field, ID, InputType } from "@nestjs/graphql";
import { IsEnum, Matches } from "class-validator";

import type { TargetType } from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { EngagementTargetTypeEnum } from "src/shared/enums";

@InputType()
export class EngagementTargetInput {
  @Field(() => EngagementTargetTypeEnum)
  @IsEnum(EngagementTargetTypeEnum)
  public targetType: TargetType;

  @Field(() => ID)
  @Matches(/^[A-Za-z0-9_-]{21}$/, { message: "Invalid target id" })
  public targetId: string;
}
