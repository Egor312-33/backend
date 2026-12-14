import { Field, Int, ObjectType } from "@nestjs/graphql";
import type {
  GetPhotoLikesResponse,
  GetPhotoRatingResponse,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";

/** Рейтинг фото (оценки 1-5) — независимые данные. */
@ObjectType()
export class PhotoRatingModel {
  /** Сколько пользователей поставили оценку */
  @Field(() => Int)
  public ratingCount: number;

  /** Средняя оценка по таргету */
  @Field()
  public ratingAvg: number;

  /** Моя оценка (1-5), null — не ставил / аноним */
  @Field(() => Int, { nullable: true })
  public myRating?: number | null;

  public static fromGrpc(response: GetPhotoRatingResponse): PhotoRatingModel {
    const model = new PhotoRatingModel();

    model.ratingCount = Number(response.ratingCount ?? 0);
    model.ratingAvg = Number(response.ratingAvg ?? 0);
    model.myRating = response.myRating ?? null;

    return model;
  }
}

/** Лайки фото — независимые данные. */
@ObjectType()
export class PhotoLikesModel {
  /** Сколько пользователей лайкнули */
  @Field(() => Int)
  public likesCount: number;

  /** Лайкнул ли я, null — аноним */
  @Field(() => Boolean, { nullable: true })
  public myLiked?: boolean | null;

  public static fromGrpc(response: GetPhotoLikesResponse): PhotoLikesModel {
    const model = new PhotoLikesModel();

    model.likesCount = Number(response.likesCount ?? 0);
    model.myLiked = response.myLiked ?? null;

    return model;
  }
}
