import { Field, ObjectType } from "@nestjs/graphql";
import { UploadImageResponse } from "@trash-streamers/contracts/dist/gen/ts/media";
import { IsDate, IsString } from "class-validator";

@ObjectType()
export class UpdateAvatarPayload implements UploadImageResponse {
  @Field(() => String, {
    description: "The new S3 key",
  })
  @IsString()
  key: string;

  @Field(() => Date, {
    description: "The synchronized timestamp of the update",
  })
  @IsDate()
  updatedAt: Date;
}
