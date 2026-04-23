import { RmqService } from "@/infrastructure/rmq/rmq.service";
import { Controller, Logger } from "@nestjs/common";
import {
  Ctx,
  EventPattern,
  GrpcMethod,
  Payload,
  RmqContext,
} from "@nestjs/microservices";
import type { AvatarRequestedEvent, CreateUsersEvent } from "@trash-streamers/contracts";
import type {
  DeleteAvatarProfileRequest,
  DeleteAvatarProfileResponse,
  GetMeRequest,
  GetMeResponse,
  GetUsersRequest,
  GetUsersResponse,
} from "@trash-streamers/contracts/dist/gen/ts/users";
import { UsersService } from "./users.service";

@Controller()
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly rmqService: RmqService,
  ) { }

  @GrpcMethod("UsersService", "GetMe")
  public async getMe(data: GetMeRequest): Promise<GetMeResponse> {
    return await this.usersService.getMe(data);
  }
  @GrpcMethod("UsersService", "GetUsers")
  public async getUsers(data: GetUsersRequest): Promise<GetUsersResponse> {
    return await this.usersService.getUsers(data);
  }

  @GrpcMethod("UsersService", "DeleteAvatarProfile")
  public async deleteAvatarProfile(
    data: DeleteAvatarProfileRequest,
  ): Promise<DeleteAvatarProfileResponse> {
    return await this.usersService.deleteAvatarProfile(data);
  }

  @EventPattern("media.avatar.requested")
  public async mediaAvatarRequested(
    @Payload() data: AvatarRequestedEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "media.avatar.requested";

    try {
      await this.usersService.updateAvatarProfile(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error("Avatar processing error: ", error.message ?? error);

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }

  @EventPattern("auth.create.users")
  public async createUsers(
    @Payload() data: CreateUsersEvent,
    @Ctx() ctx: RmqContext,
  ) {
    const event = "auth.create.users";

    try {
      await this.usersService.createUser(data);

      this.rmqService.ack(ctx, event);
    } catch (error) {
      this.logger.error("Create user processing error: ", error.message ?? error);

      this.rmqService.nack(ctx, event);

      throw error;
    }
  }
}
