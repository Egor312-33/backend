import { Field, InputType, Int } from "@nestjs/graphql";
import { IsInt, Max, Min } from "class-validator";

/** Оценка фото (1-5). userId берётся из JWT на gateway — клиент не отправляет. */
@InputType()
export class SetPhotoRatingInput {
  @Field(() => Int)
  @IsInt()
  public photoId: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(5)
  public rating: number;
}
