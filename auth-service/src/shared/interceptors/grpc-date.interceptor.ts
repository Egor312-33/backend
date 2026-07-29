import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { map } from "rxjs";
import { toTimestamp } from "@trash-streamers/common";

@Injectable()
export class GrpcDateInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    if (context.getType() !== "rpc") {
      return next.handle();
    }

    return next.handle().pipe(map((data) => this.convert(data)));
  }

  private convert(value: unknown): unknown {
    if (value instanceof Date) {
      return toTimestamp(value);
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.convert(item));
    }
    if (value !== null && typeof value === "object") {
      return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, this.convert(v)]),
      );
    }
    return value;
  }
}
