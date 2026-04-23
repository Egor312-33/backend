// src/shared/utils/register-enum.ts
import { registerEnumType } from "@nestjs/graphql";

export function registerProtoEnum<T extends object>(enumObj: T, name: string) {
  const { UNRECOGNIZED, ...cleanEnum } = enumObj as any;

  registerEnumType(cleanEnum, {
    name,
    description: `Cleaned ${name} from Proto`,
  });

  return cleanEnum;
}
