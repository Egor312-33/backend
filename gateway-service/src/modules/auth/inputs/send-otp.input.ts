import {
  Field,
  InputType,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";
import {
  AuthType,
  SendOtpRequest,
} from "@trash-streamers/contracts/dist/gen/ts/auth";
import { IsEnum, IsString, Validate } from "class-validator";
import { IdentifierValidator } from "src/shared/validators";

registerEnumType(AuthType, {
  name: "AuthType",
});

@InputType({
  description: "Data required to request a new one-time password (OTP)",
})
export class SendOtpInput implements SendOtpRequest {
  @Field(() => String, {
    description: "User identifier where the code will be sent (email or phone)",
  })
  @IsString({ message: "Identifier must be a string" })
  @Validate(IdentifierValidator)
  public identifier: string;

  @Field(() => AuthType, {
    description: "Method of delivery for the OTP",
  })
  @IsEnum(AuthType, { message: 'Type must be either "phone" or "email"' })
  public type: AuthType;
}

@ObjectType({
  description: "Result of the OTP request",
})
export class SendOtpPayload {
  @Field(() => Boolean, {
    description: "Indicates if the OTP was successfully sent",
  })
  ok: boolean;
}
