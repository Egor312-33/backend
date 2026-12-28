import { Field, Int, ObjectType } from "@nestjs/graphql";
import type {
  RatingSummary,
  RatingType,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { RatingTypeEnum } from "src/shared/enums";

/** Оценки объекта: счётчик по каждому из четырёх вариантов. */
@ObjectType()
export class RatingModel implements RatingSummary {
  @Field(() => Int)
  public poorCount: number;

  @Field(() => Int)
  public normalCount: number;

  @Field(() => Int)
  public goodCount: number;

  @Field(() => Int)
  public excellentCount: number;

  @Field(() => RatingTypeEnum, { nullable: true })
  public myRating?: RatingType;
}
