import { Controller, Logger } from "@nestjs/common";
import { NotificationsUsersService } from "./notifications-users.service";
import { InjectMetric } from "@willsoto/nestjs-prometheus";
import { Counter, Histogram } from "prom-client";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import { RmqService } from "@/infrastructure/rmq/rmq.service";

@Controller()
export class NotificationsUsersController {
  private readonly SERVICE_NAME: string;
  private readonly logger = new Logger(NotificationsUsersController.name);

  public constructor(
    private readonly notificationsUsersService: NotificationsUsersService,
    private readonly rmqService: RmqService,
    @InjectMetric("rmq_event_processing_duration_seconds")
    private readonly processingDuration: Histogram<string>,
    @InjectMetric("rmq_events_total")
    private readonly eventsTotal: Counter<string>,
  ) {
    this.SERVICE_NAME = "notification-service";
  }

  @EventPattern("auth.auth.verify")
  public async otpRequested(
    @Payload() data: AuthVerifyEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "auth.auth.verify";

    const endTimer = this.processingDuration.startTimer({
      service: this.SERVICE_NAME,
      event,
    });

    try {
      await this.notificationsUsersService.createVerifyUser(data);

      this.eventsTotal.inc({
        service: this.SERVICE_NAME,
        event,
        status: "success",
      });

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.eventsTotal.inc({
        service: this.SERVICE_NAME,
        event,
        status: "error",
      });

      this.logger.error(
        "Notification verify processing error: ",
        error.message ?? error,
      );

      this.rmqService.nack(ctx, event);

      throw error;
    } finally {
      endTimer();
    }
  }
}
