import { Controller, UseInterceptors } from "@nestjs/common";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import { RmqService } from "src/core/rmq/rmq.service";
import { SystemChatsService } from "./system-chats.service";
import { RmqMetricsInterceptor } from "src/observability/metrics/rmq-metrics.interceptor";
import { NotificationLoginEvent } from "@trash-streamers/contracts";
import { PubSub } from "graphql-subscriptions";
import { PinoLogger } from "nestjs-pino";

@UseInterceptors(RmqMetricsInterceptor)
@Controller() 
export class SystemChatsRmqController {
  public constructor(
    private readonly systemChatsService: SystemChatsService,
    private readonly rmqService: RmqService,
    private readonly logger: PinoLogger,
  ) {}


  @EventPattern("gateway.notification.login")
  public async handleLoginNotification(
    @Payload() data: NotificationLoginEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = ctx.getPattern();

    try {
      await this.systemChatsService.pubSub.publish('SECURITY_ALERT', {
        securityNotification: data
      });

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error(
        "New login detected processing error: ",
        error.message ?? error,
      );

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }
}