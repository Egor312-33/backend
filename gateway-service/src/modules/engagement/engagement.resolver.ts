import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { Int } from "@nestjs/graphql";

import { Authorized, Protected } from "src/shared/decorators";
import { OptionalJwtAuthGuard } from "src/shared/guards";
import type { UserModel } from "../users/models/user.model";
import { EngagementClientGrpc } from "./engagement.grpc";
import { EngagementPublisher } from "./engagement.publisher";
import { SetPhotoLikeInput } from "./inputs/set-photo-like.input";
import { SetPhotoRatingInput } from "./inputs/set-photo-rating.input";
import { PhotoLikesModel, PhotoRatingModel } from "./models/engagement.model";

/** Полиморфный таргет: пока только фото стримеров, далее фото эпох/сквадов. */
const PHOTO_TARGET_TYPE = "photo";

/** Рейтинг и лайки — независимые данные: свои Query, свои Mutation, свои RMQ-события. */
@Resolver(() => PhotoRatingModel)
export class EngagementResolver {
  public constructor(
    private readonly engagementClient: EngagementClientGrpc,
    private readonly publisher: EngagementPublisher,
  ) {}

  /**
   * Чтение рейтинга: публичное — агрегаты видны всем, как на больших сайтах.
   * «Моя» оценка возвращается только при валидном JWT (OptionalJwtAuthGuard);
   * для анонимного user_id пустой — Rust вернёт my_rating = null.
   */
  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => PhotoRatingModel, { name: "getPhotoRating" })
  public async getPhotoRating(
    @Args("photoId", { type: () => Int }) photoId: number,
    @Authorized() user: UserModel | null,
  ): Promise<PhotoRatingModel> {
    const response = await this.engagementClient.call("getPhotoRating", {
      targetType: PHOTO_TARGET_TYPE,
      targetId: photoId,
      userId: user?.id ?? "",
    });

    return PhotoRatingModel.fromGrpc(response);
  }

  /** Чтение лайков: публичное; my_liked только при валидном JWT. */
  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => PhotoLikesModel, { name: "getPhotoLikes" })
  public async getPhotoLikes(
    @Args("photoId", { type: () => Int }) photoId: number,
    @Authorized() user: UserModel | null,
  ): Promise<PhotoLikesModel> {
    const response = await this.engagementClient.call("getPhotoLikes", {
      targetType: PHOTO_TARGET_TYPE,
      targetId: photoId,
      userId: user?.id ?? "",
    });

    return PhotoLikesModel.fromGrpc(response);
  }

  /**
   * Оценка: через очередь RMQ (продакшен-паттерн больших сайтов). Только авторизованным.
   * userId — из JWT (guard/decorator): клиент его не отправляет.
   * Возвращает актуальные агрегаты (ratingAvg/ratingCount/myRating) — фронт
   * обновляет кеш из ответа мутации (без refetch).
   */
  @Protected()
  @Mutation(() => PhotoRatingModel, { name: "setPhotoRating" })
  public async setPhotoRating(
    @Args("input") input: SetPhotoRatingInput,
    @Authorized() user: UserModel,
  ): Promise<PhotoRatingModel> {
    await this.publisher.publishRatingChanged({
      targetType: PHOTO_TARGET_TYPE,
      targetId: input.photoId,
      userId: user.id,
      rating: input.rating,
    });

    const response = await this.engagementClient.call("getPhotoRating", {
      targetType: PHOTO_TARGET_TYPE,
      targetId: input.photoId,
      userId: user.id,
    });

    return PhotoRatingModel.fromGrpc(response);
  }

  /**
   * Лайк: через очередь RMQ. Только авторизованным. userId — из JWT.
   * Возвращает актуальные агрегаты (likesCount/myLiked) для кеша фронта.
   */
  @Protected()
  @Mutation(() => PhotoLikesModel, { name: "setPhotoLike" })
  public async setPhotoLike(
    @Args("input") input: SetPhotoLikeInput,
    @Authorized() user: UserModel,
  ): Promise<PhotoLikesModel> {
    await this.publisher.publishLikeChanged({
      targetType: PHOTO_TARGET_TYPE,
      targetId: input.photoId,
      userId: user.id,
      isLiked: input.isLiked,
    });

    const response = await this.engagementClient.call("getPhotoLikes", {
      targetType: PHOTO_TARGET_TYPE,
      targetId: input.photoId,
      userId: user.id,
    });

    return PhotoLikesModel.fromGrpc(response);
  }
}

