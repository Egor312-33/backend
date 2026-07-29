import { Args, Info, Mutation, Query, Resolver } from "@nestjs/graphql";
import { VideoClientGrpc } from "./video.grpc";
import { Authorized, Protected } from "src/shared/decorators";
import {
  ConfirmVideoUploadInput,
  ConfirmVideoUploadPayload,
  FindAllFilterVideosInput,
} from "./inputs";
import type { UserModel } from "../users/models/user.model";
import { VideoModel } from "./models/video.model";
import { generateFieldMask, timestampToDate } from "@trash-streamers/common";
import { UpdateVideoInput } from "./inputs/update-video.input";
import { Video } from "@trash-streamers/contracts/dist/gen/ts/video";
import type { GraphQLResolveInfo } from "graphql";
import { getTopLevelFields } from "src/shared/utils";

@Resolver()
export class VideoResolver {
  public constructor(private readonly videoClient: VideoClientGrpc) {}

  @Protected()
  @Mutation(() => ConfirmVideoUploadPayload, { name: "confirmVideoUpload" })
  public async confirmVideoUpload(
    @Authorized() user: UserModel,
    @Args("input") input: ConfirmVideoUploadInput,
  ) {
    const response = await this.videoClient.call("confirmVideoUpload", {
      videoId: input.videoId,
      fileKey: input.fileKey,
      contentType: input.contentType,
      ownerId: user.id,
    });
    return {
      success: response.success,
    };
  }

  @Protected()
  @Query(() => [VideoModel], { name: "getAllVideosOwner" })
  public async getAllVideosOwner(
    @Authorized() user: UserModel,
    @Info() info: GraphQLResolveInfo,
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.videoClient.call("getAllVideosOwner", {
      ownerId: user.id,
      selectMask: {
        paths: selectFields,
      },
    });

    return response.videos.map((video) => ({
      ...video,
      createdAt: timestampToDate(video.createdAt),
      updatedAt: timestampToDate(video.updatedAt),
    }));
  }

  @Query(() => VideoModel, { name: "getPublicVideoBySlug" })
  public async getPublicVideoBySlug(
    @Args("slug") slug: string,
    @Info() info: GraphQLResolveInfo,
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.videoClient.call("getPublicVideoBySlug", {
      slug: slug,
      selectMask: {
        paths: selectFields,
      },
    });

    return {
      ...response.video,
      createdAt: timestampToDate(response.video!.createdAt),
      updatedAt: timestampToDate(response.video!.updatedAt),
    };
  }

  @Protected()
  @Query(() => VideoModel, { name: "getSettingVideoBySlug" })
  public async getSettingVideoBySlug(
    @Authorized() user: UserModel,
    @Args("slug") slug: string,
    @Info() info: GraphQLResolveInfo,
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.videoClient.call("getSettingVideoBySlug", {
      slug: slug,
      ownerId: user.id,
      selectMask: {
        paths: selectFields,
      },
    });

    return {
      ...response.video,
      createdAt: timestampToDate(response.video!.createdAt),
      updatedAt: timestampToDate(response.video!.updatedAt),
    };
  }

  @Protected()
  @Mutation(() => VideoModel, { name: "updateSettingsVideo" })
  public async updateSettingsVideo(
    @Args("slug") slug: string,
    @Args("input") input: UpdateVideoInput,
    @Args("categoryId", { type: () => [String] }) categoryIds: string[],
    @Authorized() user: UserModel,
  ) {
    const paths = generateFieldMask(input);

    const response = await this.videoClient.call("updateSettingsVideo", {
      slug: slug,
      ownerId: user.id,
      video: input as Video,
      categoryIds,
      updateMask: { paths },
    });

    return {
      ...response.video,
      createdAt: timestampToDate(response.video!.createdAt),
      updatedAt: timestampToDate(response.video!.updatedAt),
    };
  }

  @Query(() => [VideoModel], { name: "findAllFilterVideos" })
  public async findAllFilterVideos(
    @Args("input") input: FindAllFilterVideosInput,
    @Info() info: GraphQLResolveInfo,
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.videoClient.call("findAllFilterVideos", {
      take: input.take,
      skip: input.skip,
      searchTerm: input.searchTerm,
      selectMask: {
        paths: selectFields,
      },
    });

    return response.videos.map((video) => ({
      ...video,
      createdAt: timestampToDate(video.createdAt),
      updatedAt: timestampToDate(video.updatedAt),
    }));
  }
}
