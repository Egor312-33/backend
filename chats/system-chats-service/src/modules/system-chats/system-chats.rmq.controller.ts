import { Controller, UseInterceptors } from "@nestjs/common";
import { SystemChatsService } from "./system-chats.service";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import type {
  CreateSystemChatsEvent,
  LoginDetectedEvent,
} from "@trash-streamers/contracts";
import { RmqService } from "@/infrastructure/rmq/rmq.service";
import { RmqMetricsInterceptor } from "@/observability/metrics/rmq-metrics.interceptor";
import { PinoLogger } from "nestjs-pino";

@UseInterceptors(RmqMetricsInterceptor)
@Controller()
export class SystemChatsRmqController {
  public constructor(
    private readonly systemChatsService: SystemChatsService,
    private readonly rmqService: RmqService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(SystemChatsRmqController.name);
  }

  @EventPattern("auth.create.system.chat.requested")
  public async createChats(
    @Payload() data: CreateSystemChatsEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = ctx.getPattern();

    try {
      await this.systemChatsService.createChats(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      console.error('ПОЛНАЯ ОШИБКА:', error);
      this.logger.error(
        "Create system chats processing error: ",
        error.message ?? error,
      );

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }

  @EventPattern("auth.login.detected")
  public async handleLoginNotification(
    @Payload() data: LoginDetectedEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = ctx.getPattern();

    try {
      await this.systemChatsService.sendSystemNotification(data);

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
