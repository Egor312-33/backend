import { Field, InputType } from "@nestjs/graphql";
import { IsArray, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { CategoryTranslationInput } from "./create-category-translation.input";

@InputType()
export class CreateCategoryInput {
  @Field(() => [CategoryTranslationInput])
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryTranslationInput)
  public translations: CategoryTranslationInput[];
}
