import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";

import { Authorized, Protected } from "src/shared/decorators";
import { OptionalJwtAuthGuard } from "src/shared/guards";
import type { UserModel } from "../users/models/user.model";
import { EngagementClientGrpc } from "./engagement.grpc";
import { SetRatingInput } from "./inputs/set-rating.input";
import { SetVoteInput } from "./inputs/set-vote.input";
import { EngagementTargetInput } from "./inputs/engagement-target.input";
import { RatingModel } from "./models/rating.model";
import { VotesModel } from "./models/votes.model";
import { TargetVotesModel } from "./models/target-votes.model";
import { BatchGetVotesInput } from "./inputs/batch-get-votes.input";

@Resolver()
export class EngagementResolver {
  public constructor(private readonly engagementClient: EngagementClientGrpc) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => VotesModel, { name: "getVotes" })
  public async getVotes(
    @Args("data") input: EngagementTargetInput,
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
    @Args("data") input: EngagementTargetInput,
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
    @Args("data") input: EngagementTargetInput,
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
    @Args("data") input: EngagementTargetInput,
    @Authorized() user: UserModel,
  ): Promise<RatingModel> {
    const response = await this.engagementClient.call("removeRating", {
      target: this.toTarget(input),
      userId: user.id,
    });

    return response.rating!;
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Query(() => [TargetVotesModel], { name: "batchGetVotes" })
  public async batchGetVotes(
    @Args("data") input: BatchGetVotesInput,
    @Authorized() user: UserModel | null,
  ): Promise<TargetVotesModel[]> {
    const response = await this.engagementClient.call("batchGetVotes", {
      targetType: input.targetType,
      targetIds: input.targetIds,
      userId: user?.id,
    });

    return (response.items ?? []).map((item) => ({
      targetId: item.targetId,
      votes: item.votes!,
    }));
  }

  private toTarget(input: EngagementTargetInput) {
    return { type: input.targetType, id: input.targetId };
  }
}
