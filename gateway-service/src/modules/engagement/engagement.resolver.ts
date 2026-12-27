import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";

import { Authorized, Protected } from "src/shared/decorators";
import { OptionalJwtAuthGuard } from "src/shared/guards";
import type { UserModel } from "../users/models/user.model";
import { EngagementClientGrpc } from "./engagement.grpc";
import { SetRatingInput } from "./inputs/set-rating.input";
import { SetVoteInput } from "./inputs/set-vote.input";
import { TargetInput } from "./inputs/target.input";
import { RatingModel } from "./models/rating.model";
import { VotesModel } from "./models/votes.model";

@Resolver()
export class EngagementResolver {
  public constructor(private readonly engagementClient: EngagementClientGrpc) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => VotesModel, { name: "getVotes" })
  public async getVotes(
    @Args("data") input: TargetInput,
    @Authorized() user: UserModel | null,
  ): Promise<VotesModel> {
    const response = await this.engagementClient.call("getVotes", {
      target: this.toTarget(input),
      userId: user?.id,
    });

    return response.votes!;
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => RatingModel, { name: "getRating" })
  public async getRating(
    @Args("data") input: TargetInput,
    @Authorized() user: UserModel | null,
  ): Promise<RatingModel> {
    const response = await this.engagementClient.call("getRating", {
      target: this.toTarget(input),
      userId: user?.id,
    });

    return response.rating!;
  }

  @Protected()
  @Mutation(() => VotesModel, { name: "setVote" })
  public async setVote(
    @Args("data") input: SetVoteInput,
    @Authorized() user: UserModel,
  ): Promise<VotesModel> {
    const response = await this.engagementClient.call("setVote", {
      target: this.toTarget(input),
      userId: user.id,
      vote: input.vote,
    });

    return response.votes!;
  }

  @Protected()
  @Mutation(() => VotesModel, { name: "removeVote" })
  public async removeVote(
    @Args("data") input: TargetInput,
    @Authorized() user: UserModel,
  ): Promise<VotesModel> {
    const response = await this.engagementClient.call("removeVote", {
      target: this.toTarget(input),
      userId: user.id,
    });

    return response.votes!;
  }

  @Protected()
  @Mutation(() => RatingModel, { name: "setRating" })
  public async setRating(
    @Args("data") input: SetRatingInput,
    @Authorized() user: UserModel,
  ): Promise<RatingModel> {
    const response = await this.engagementClient.call("setRating", {
      target: this.toTarget(input),
      userId: user.id,
      rating: input.rating,
    });

    return response.rating!;
  }

  @Protected()
  @Mutation(() => RatingModel, { name: "removeRating" })
  public async removeRating(
    @Args("data") input: TargetInput,
    @Authorized() user: UserModel,
  ): Promise<RatingModel> {
    const response = await this.engagementClient.call("removeRating", {
      target: this.toTarget(input),
      userId: user.id,
    });

    return response.rating!;
  }

  private toTarget(input: TargetInput) {
    return { type: input.targetType, id: input.targetId };
  }
}
