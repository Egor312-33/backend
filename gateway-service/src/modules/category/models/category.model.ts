import { Field, ID, ObjectType, registerEnumType } from "@nestjs/graphql";
import {
  type Category,
  TargetType,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import { IsArray, IsEnum, IsString, ValidateNested } from "class-validator";
import { CategoryTranslationModel } from "./category-translation.model";

registerEnumType(TargetType, {
  name: "TargetType",
  description: "Category type",
});

@ObjectType()
export class CategoryModel implements Category {
  @Field(() => ID, { description: "Unique identifier of the category" })
  @IsString()
  public id: string;

  @Field(() => String)
  @IsString()
  public slug: string;

  @Field(() => String)
  @IsString()
  public thumbnailUrl: string;

  @Field(() => [TargetType], {
    description: "Category type (VIDEO, BLOG, etc.)",
  })
  @IsArray()
  @IsEnum(TargetType, { each: true })
  public targets: TargetType[];

  @Field(() => [CategoryTranslationModel])
  @IsArray()
  @ValidateNested({ each: true })
  public translations: CategoryTranslationModel[];

  @Field(() => Date, { description: "Category creation date" })
  public updatedAt: Date;

  @Field(() => Date, { description: "Category last update date" })
  public createdAt: Date;
}
