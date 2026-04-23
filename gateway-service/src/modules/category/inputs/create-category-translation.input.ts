import { Field, InputType } from "@nestjs/graphql";
import {
  CreateCategoryTranslation,
  Language,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { LanguageEnum } from "src/shared/enums";

@InputType()
export class CategoryTranslationInput implements CreateCategoryTranslation {
  @Field(() => LanguageEnum)
  @IsEnum(LanguageEnum)
  public language: Language;

  @Field(() => String)
  @IsString()
  public title: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  public description?: string;
}
