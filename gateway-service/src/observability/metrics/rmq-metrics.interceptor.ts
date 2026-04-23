import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from "@nestjs/common";
import { InjectMetric } from "@willsoto/nestjs-prometheus";
import { Counter, Histogram } from "prom-client";
import { type Observable, tap, catchError } from "rxjs";
import { RmqContext } from "@nestjs/microservices";

@Injectable()
export class RmqMetricsInterceptor implements NestInterceptor {
  private readonly SERVICE_NAME: string;

  public constructor(
    @InjectMetric("rmq_events_total")
    private readonly counter: Counter<string>,
    @InjectMetric("rmq_event_processing_duration_seconds")
    private readonly histogram: Histogram<string>,
  ) {
    this.SERVICE_NAME = "system-chats-service";
  }

  public intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> {
    const rpcContext = context.switchToRpc();
    const rmqContext = rpcContext.getContext<RmqContext>();

    const event = rmqContext.getPattern();

    const endTimer = this.histogram.startTimer({
      service: this.SERVICE_NAME,
      event,
    });

    return next.handle().pipe(
      tap(() => {
        this.counter.inc({
          service: this.SERVICE_NAME,
          event,
          status: "success",
        });
        endTimer();
      }),
      catchError((error) => {
        this.counter.inc({
          service: this.SERVICE_NAME,
          event,
          status: "error",
        });
        endTimer();
        throw error;
      }),
    );
  }
}
