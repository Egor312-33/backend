import { Field, InputType } from "@nestjs/graphql";
import { TargetType } from "@trash-streamers/contracts/dist/gen/ts/category";
import { CategoryTranslationInput } from "./create-category-translation.input";

@InputType()
export class UpdateCategoryInput {
  @Field(() => [TargetType], {
    description: "Список целевых типов контента",
  })
  targets: TargetType[];

  @Field(() => [CategoryTranslationInput], {
    description: "Переводы названия и описания",
  })
  translations: CategoryTranslationInput[];
}
