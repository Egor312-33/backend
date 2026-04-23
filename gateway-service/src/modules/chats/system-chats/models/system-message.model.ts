import { Field, ID, ObjectType } from '@nestjs/graphql';
import type { SystemMessage } from '@trash-streamers/contracts/dist/gen/ts/system-chats';

@ObjectType()
export class SystemMessageModel implements SystemMessage {
    @Field(() => ID)
    id: string;

    @Field(() => String)
    chatId: string;

    @Field(() => String)
    senderId: string;

    @Field(() => String)
    content: string;

    @Field(() => String)
    authTag: string;

    @Field(() => String)
    initialVector: string;

    @Field(() => Boolean)
    isEdited: boolean;

    @Field(() => Boolean)
    isDeleted: boolean;

    @Field(() => Date)
    createdAt: Date;

    @Field(() => Date)
    updatedAt: Date;
}

