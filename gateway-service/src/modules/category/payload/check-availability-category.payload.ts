import { Field, ObjectType } from "@nestjs/graphql";
import type { CheckAvailabilityCategoryResponse } from "@trash-streamers/contracts/dist/gen/ts/category";
import { IsBoolean } from "class-validator";

@ObjectType()
export class checkAvailabilityCategoryPayload implements CheckAvailabilityCategoryResponse {
  @Field(() => Boolean, {
    description: "Response chech availability category",
  })
  @IsBoolean()
  isAvailable: boolean;
}
