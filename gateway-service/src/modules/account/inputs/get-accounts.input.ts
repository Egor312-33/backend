import { Field, InputType } from "@nestjs/graphql";
import { GetAccountsRequest } from "@trash-streamers/contracts/dist/gen/ts/account";

@InputType()
export class GetAccountsInput implements GetAccountsRequest {
  @Field(() => [String], { description: "" })
  public ids: string[];
}
