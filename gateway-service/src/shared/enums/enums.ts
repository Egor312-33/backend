import { Language } from "@trash-streamers/contracts/dist/gen/ts/category";
import { registerProtoEnum } from "../utils/register-enum.utils";
import { Access, Status } from "@trash-streamers/contracts/dist/gen/ts/video";
import { TargetType as CommentTargetType } from "@trash-streamers/contracts/dist/gen/ts/comments";
import {
  RatingType,
  VoteType,
  TargetType as EngagementTargetType,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";

export const LanguageEnum = registerProtoEnum(Language, "Language");
export const AccessEnum = registerProtoEnum(Access, "Access");
export const StatusEnum = registerProtoEnum(Status, "Status");
export const CommentTargetTypeEnum = registerProtoEnum(
  CommentTargetType,
  "CommentTargetType",
);
export const VoteTypeEnum = registerProtoEnum(VoteType, "VoteType");
export const RatingTypeEnum = registerProtoEnum(RatingType, "RatingType");
export const EngagementTargetTypeEnum = registerProtoEnum(
  EngagementTargetType,
  "EngagementTargetType",
);
