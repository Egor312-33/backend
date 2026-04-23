import { Field, ObjectType } from "@nestjs/graphql";
import { GetVideoUploadTicketResponse } from "@trash-streamers/contracts/dist/gen/ts/media";

@ObjectType()
export class VideoUploadTicket implements GetVideoUploadTicketResponse {
  @Field(() => String, { description: "URL для загрузки (S3 Presigned URL)" })
  uploadUrl: string;

  @Field(() => String, { description: "Ключ файла в хранилище" })
  fileKey: string;

  @Field(() => String)
  videoId: string;
}
