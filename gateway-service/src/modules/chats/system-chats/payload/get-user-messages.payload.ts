import { Field, ID, ObjectType } from "@nestjs/graphql";
import { SystemMessageModel } from "../models/system-message.model";

@ObjectType()
export class GetUserMessagesPayload {
    @Field(() => ID)
    chatId: string;

    @Field(() => String)
    encryptedChatKey: string;

    @Field(() => [SystemMessageModel])
    messages: SystemMessageModel[];
}