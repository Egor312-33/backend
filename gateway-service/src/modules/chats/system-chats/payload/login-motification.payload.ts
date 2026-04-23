import { Field, ID, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class LoginNotificationPayload {
  @Field(() => ID) messageId: string;
  @Field(() => String ) content: string;
  @Field(() => String) authTag: string;
  @Field(() => String) iv: string;
  @Field(() => String) userId: string;
}