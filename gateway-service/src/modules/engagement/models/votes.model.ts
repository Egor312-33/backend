import { Field, Int, ObjectType } from "@nestjs/graphql";
import type {
  VotesSummary,
  VoteType,
} from "@trash-streamers/contracts/dist/gen/ts/engagement";
import { VoteTypeEnum } from "src/shared/enums";

/** Лайки и дизлайки объекта. */
@ObjectType()
export class VotesModel implements VotesSummary {
  @Field(() => Int)
  public likesCount: number;

  @Field(() => Int)
  public dislikesCount: number;
  @Field(() => VoteTypeEnum, { nullable: true })
  public myVote?: VoteType;
}
