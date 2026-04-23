import { Field, ID, ObjectType, registerEnumType } from "@nestjs/graphql";
import { Account, Role } from "@trash-streamers/contracts/dist/gen/ts/account";
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";

registerEnumType(Role, {
  name: "Role",
  description: "User roles in the system",
});

@ObjectType()
export class AccountModel implements Account {
  @Field(() => ID, { description: "Unique identifier of the account" })
  @IsString()
  public id: string;

  @Field(() => String, { description: "User email address", nullable: true })
  @IsOptional()
  @IsEmail({}, { message: "Invalid email format" })
  public email: string;

  @Field(() => String, { description: "User phone number", nullable: true })
  @IsOptional()
  @IsString()
  public phone: string;

  @Field(() => Boolean, { description: "Flag indicating if phone is verified" })
  @IsBoolean()
  public isPhoneVerified: boolean;

  @Field(() => Boolean, { description: "Flag indicating if email is verified" })
  @IsBoolean()
  public isEmailVerified: boolean;

  @Field(() => Role, { description: "Account role (USER, ADMIN, etc.)" })
  @IsEnum(Role)
  public role: Role;

  @Field(() => String, { description: "Associated User ID", nullable: true })
  @IsString()
  public userId: string;

  @Field(() => Date, { description: "Account creation date" })
  public updatedAt: Date;

  @Field(() => Date, { description: "Account last update date" })
  public createdAt: Date;
}
