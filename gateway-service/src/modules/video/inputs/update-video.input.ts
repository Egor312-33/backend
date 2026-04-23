import { Field, InputType } from "@nestjs/graphql";
import { Access, Video } from "@trash-streamers/contracts/dist/gen/ts/video";
import { IsOptional, IsString, Length, IsEnum } from "class-validator";
import { AccessEnum } from "src/shared/enums";

@InputType()
export class UpdateVideoInput implements Partial<Video> {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;

  @Field(() => AccessEnum, { nullable: true })
  @IsOptional()
  @IsEnum(AccessEnum)
  access?: Access;
}
