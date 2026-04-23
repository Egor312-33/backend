import { Field, InputType, ObjectType } from '@nestjs/graphql'
import { AuthType, VerifyOtpRequest } from '@trash-streamers/contracts/dist/gen/ts/auth'
import { IsEnum, IsNotEmpty, IsNumberString, IsString, Length, Validate } from 'class-validator'
import { IdentifierValidator } from 'src/shared/validators'

@InputType({
    description: 'Data required to verify the one-time password (OTP)'
})
export class VerifyOtpInput implements VerifyOtpRequest {
    @Field(() => String, {
        description: 'User identifier (email address or phone number)'
    })
    @IsString({ message: 'Identifier must be a string' })
    @Validate(IdentifierValidator)
    public identifier: string

    @Field(() => String, {
        description: 'The 6-digit verification code received by the user'
    })
    @IsNotEmpty({ message: 'Verification code is required' })
    @IsNumberString({}, { message: 'Verification code must contain only numbers' })
    @Length(6, 6, { message: 'Verification code must be exactly 6 digits' })
    public code: string

    @Field(() => AuthType, {
        description: 'The delivery method used for the OTP'
    })
    @IsEnum(AuthType)
    public type: AuthType
}


@ObjectType()
export class VerifyOtpPayload {
    @Field(() => String, {
        description: 'JWT access token for authorized requests'
    })
    @IsString()
    accessToken: string
}