import { Args, Info, Query, Resolver, Subscription } from "@nestjs/graphql";
import { timestampToDate } from "@trash-streamers/common";
import { GraphQLResolveInfo } from "graphql";
import { PubSub } from "graphql-subscriptions";
import { PinoLogger } from "nestjs-pino";
import { UserModel } from "src/modules/users/models/user.model";
import { Authorized, Protected } from "src/shared/decorators";
import { getTopLevelFields } from "src/shared/utils";
import { GetUserMessagesPayload } from "./payload/get-user-messages.payload";
import { LoginNotificationPayload } from "./payload/login-motification.payload";
import { SystemChatsClientGrpc } from "./system-chats.grpc";
import { SystemChatsService } from "./system-chats.service";



@Resolver()
export class SystemChatsResolver {
  private readonly pubSub: PubSub
  public constructor(
    private readonly systemChatsService: SystemChatsService,
    private readonly systemChatsClient: SystemChatsClientGrpc,
    private readonly logger: PinoLogger,
  ) { this.pubSub = new PubSub() }


  @Protected()
  @Query(() => GetUserMessagesPayload, { name: "getUserSystemMessages" })
  public async getUserSystemMessages(
    @Authorized() user: UserModel,
    @Info() info: GraphQLResolveInfo,
    @Args('publicKey') publicKey: string
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.systemChatsClient.call('getUserMessages', {
      publicKey,
      userId: user.id,
      selectMask: {
        paths: selectFields,
      },
    });

    return {
      chatId: response.chatId,
      encryptedChatKey: response.encryptedChatKey,
      messages: response.messages.map((message) => ({
        ...message,
        createdAt: timestampToDate(message.createdAt),
        updatedAt: timestampToDate(message.updatedAt),
      })),
    };
  }

  @Subscription(() => LoginNotificationPayload, {
    name: 'securityNotification',
    filter: (payload, variables, context) => {

      if (!context.user || !context.user.id) {
        return false;
      }
      return payload.securityNotification.userId === context.user.id;
    },
  })
  public securityNotification() {
    return this.systemChatsService.pubSub.asyncIterableIterator('SECURITY_ALERT');
  }
}
