import { Field, ObjectType, InputType } from "@nestjs/graphql";
import {
  type CategoryTranslation,
  Language,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import { IsEnum, IsString } from "class-validator";
import { LanguageEnum } from "src/shared/enums";

@ObjectType()
export class CategoryTranslationModel implements CategoryTranslation {
  @Field(() => String)
  @IsString()
  public id: string;

  @Field(() => LanguageEnum)
  @IsEnum(LanguageEnum)
  public language: Language;

  @Field(() => String)
  @IsString()
  public title: string;

  @Field(() => String, { nullable: true })
  @IsString()
  public description?: string;
}
