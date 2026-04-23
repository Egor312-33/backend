import { Field, ID, ObjectType } from "@nestjs/graphql";
import { User } from "@trash-streamers/contracts/dist/gen/ts/users";
import { IsString } from "class-validator";

@ObjectType()
export class UserModel implements User {
  @Field(() => ID)
  @IsString()
  public id: string;

  @Field({ nullable: true })
  @IsString()
  public userName?: string;

  @Field({ nullable: true })
  @IsString()
  public avatar?: string;

  @Field({ nullable: true })
  @IsString()
  public displayName?: string;

  @Field(() => Date, { description: "User creation date", nullable: true })
  public updatedAt: Date;

  @Field(() => Date, { description: "User last update date", nullable: true })
  public createdAt: Date;
}
