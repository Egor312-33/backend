import { Controller, Logger, UseInterceptors } from "@nestjs/common";
import { SystemChatsService } from "./system-chats.service";

import { GrpcMetricsInterceptor } from "@/observability/metrics/grpc-metrics.interceptor";
import { GrpcMethod } from "@nestjs/microservices";
import type { GetUserMessagesRequest, GetUserMessagesResponse } from "@trash-streamers/contracts/dist/gen/ts/system-chats";

@UseInterceptors(GrpcMetricsInterceptor)
@Controller()
export class SystemChatsGrpcController {
  private readonly logger = new Logger(SystemChatsGrpcController.name);

  public constructor(private readonly systemChatsService: SystemChatsService) { }

  @GrpcMethod("SystemChatsService", "GetUserMessages")
  public async getUserMessages(
    data: GetUserMessagesRequest,
  ): Promise<GetUserMessagesResponse> {
    return await this.systemChatsService.getUserMessages(data);
  }
}
