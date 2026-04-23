import { Field, ObjectType } from "@nestjs/graphql";
import type { DeleteCategoryResponse } from "@trash-streamers/contracts/dist/gen/ts/category";
import { IsBoolean } from "class-validator";

@ObjectType()
export class DeleteCategoryPayload implements DeleteCategoryResponse {
  @Field(() => Boolean, {
    description: "Response chech delete category",
  })
  @IsBoolean()
  status: boolean;
}
