import { AuthType } from '@trash-streamers/contracts/dist/gen/ts/auth'
import {
    ValidationArguments,
    ValidatorConstraint,
    type ValidatorConstraintInterface
} from 'class-validator'
import { SendOtpInput } from 'src/modules/auth/inputs'

@ValidatorConstraint({ name: 'IdentifierValidator', async: false })
export class IdentifierValidator implements ValidatorConstraintInterface {
    public validate(value: string, args: ValidationArguments): boolean {
        const object = args.object as SendOtpInput

        if (object.type === AuthType.EMAIL) {
            return (
                typeof value === 'string' &&
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            )
        } else if (object.type === AuthType.PHONE) {
            return typeof value === 'string' && /^\+?\d{10,15}$/.test(value)
        }

        return false
    }

    public defaultMessage(args: ValidationArguments): string {
        const object = args.object as SendOtpInput

        if (object.type === AuthType.EMAIL) return 'identifier must be a valid email'
        if (object.type === AuthType.PHONE)
            return 'identifier must be a valid phone number'

        return 'Invalid identifier'
    }
}
