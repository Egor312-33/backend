import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { MediaClientGrpc } from "./media.grpc";
import { Authorized, Protected } from "src/shared/decorators";
import type { UserModel } from "../users/models/user.model";
import { Folder } from "@trash-streamers/contracts/dist/gen/ts/media";
import { FileValidationPipe } from "src/shared/pipes/file-validation.pipe";
import { GraphQLUpload, FileUpload } from "graphql-upload-ts";
import type { Readable } from "stream";
import { timestampToDate } from "@trash-streamers/common";
import { UpdateAvatarPayload } from "./payload/update-avatar.payload";
import { VideoUploadTicket } from "./payload/video-upload-ticket.payload";

@Resolver("Media")
export class MediaResolver {
  public constructor(private readonly mediaClient: MediaClientGrpc) {}

  @Protected()
  @Mutation(() => UpdateAvatarPayload, { name: "updateAvatarProfile" })
  public async updateAvatarProfile(
    @Authorized() user: UserModel,
    @Args(
      "avatar",
      {
        type: () => GraphQLUpload,
        description: "Файл аватара (изображение или GIF)",
      },
      FileValidationPipe,
    )
    avatar: FileUpload,
  ) {
    const stream = avatar.createReadStream() as Readable;
    const buffer = Buffer.concat(await stream.toArray());

    const response = await this.mediaClient.call("uploadImage", {
      fileName: user.id,
      folder: Folder.AVATAR,
      contentType: avatar.mimetype,
      data: buffer,
      resizeWidth: 512,
      resizeHeight: 512,
    });
    return {
      key: response.key,
      updatedAt: timestampToDate(response.updatedAt),
    };
  }

  @Protected()
  @Query(() => VideoUploadTicket, { name: "getVideoUploadTicket" })
  public async getVideoUploadTicket(
    @Authorized() user: UserModel,
    @Args("fileName", { type: () => String }) fileName: string,
    @Args("contentType", { type: () => String }) contentType: string,
  ) {
    console.log("usersMedia", user);
    const response = await this.mediaClient.call("getVideoUploadTicket", {
      contentType,
      fileName,
      ownerId: user.id,
    });
    return {
      uploadUrl: response.uploadUrl,
      fileKey: response.fileKey,
      videoId: response.videoId,
    };
  }
}
