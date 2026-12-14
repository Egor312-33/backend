import { Language } from "@trash-streamers/contracts/dist/gen/ts/category";
import { registerProtoEnum } from "../utils/register-enum.utils";
import { Access, Status } from "@trash-streamers/contracts/dist/gen/ts/video";
import { TargetType } from "@trash-streamers/contracts/dist/gen/ts/comments";

export const LanguageEnum = registerProtoEnum(Language, "Language");
export const AccessEnum = registerProtoEnum(Access, "Access");
export const StatusEnum = registerProtoEnum(Status, "Status");
export const CommentTargetTypeEnum = registerProtoEnum(
  TargetType,
  "CommentTargetType",
);
