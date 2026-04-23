import { Language } from "@trash-streamers/contracts/dist/gen/ts/category";
import { registerProtoEnum } from "../utils/register-enum.utils";
import { Access, Status } from "@trash-streamers/contracts/dist/gen/ts/video";

export const LanguageEnum = registerProtoEnum(Language, "Language");
export const AccessEnum = registerProtoEnum(Access, "Access");
export const StatusEnum = registerProtoEnum(Status, "Status");
