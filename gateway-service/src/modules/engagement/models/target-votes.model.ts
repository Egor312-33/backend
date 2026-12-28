import { Field, ID, ObjectType } from "@nestjs/graphql";

import { VotesModel } from "./votes.model";

@ObjectType()
export class TargetVotesModel {
  @Field(() => ID)
  public targetId: string;

  @Field(() => VotesModel)
  public votes: VotesModel;
}
