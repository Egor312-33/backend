import { Field, InputType, ObjectType } from "@nestjs/graphql";
import { IsNotEmpty, IsUUID } from "class-validator";

@InputType()
export class ConfirmVideoUploadInput {
  @Field(() => String)
  @IsUUID()
  @IsNotEmpty()
  videoId: string;

  @Field(() => String)
  @IsNotEmpty()
  fileKey: string;

  @Field(() => String)
  @IsNotEmpty()
  contentType: string;
}

@ObjectType()
export class ConfirmVideoUploadPayload {
  @Field(() => Boolean)
  success: boolean;
}
