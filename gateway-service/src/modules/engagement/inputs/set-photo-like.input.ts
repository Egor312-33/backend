import { Field, InputType, Int } from "@nestjs/graphql";
import { IsBoolean, IsInt } from "class-validator";

/** Лайк фото. userId берётся из JWT на gateway — клиент не отправляет. */
@InputType()
export class SetPhotoLikeInput {
  @Field(() => Int)
  @IsInt()
  public photoId: number;

  /** Лайк (состояние: true — поставить, false — снять) */
  @Field()
  @IsBoolean()
  public isLiked: boolean;
}
