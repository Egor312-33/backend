import { Field, ObjectType } from "@nestjs/graphql";
import type { GetCommentsResponse } from "@trash-streamers/contracts/dist/gen/ts/comments";
import { CommentModel } from "./comment.model";

@ObjectType()
export class PhotoCommentsModel implements GetCommentsResponse {
  @Field(() => [CommentModel], {
    description: "Comments of the requested page",
  })
  public comments: CommentModel[];

  @Field(() => String, {
    description:
      "Token of the next page, empty string if there are no more pages",
  })
  public nextPageToken: string;
}
