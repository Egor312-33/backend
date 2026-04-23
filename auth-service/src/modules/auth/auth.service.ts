import { MessagingService } from "@/infrastructure/messaging/messaging.service";
import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { RpcException } from "@nestjs/microservices";
import { Account } from "@prisma/generated/client";
import { RpcStatus } from "@trash-streamers/common";
import {
  AuthType,
  type RefreshRequest,
  type SendOtpRequest,
  type VerifyOtpRequest,
} from "@trash-streamers/contracts/dist/gen/ts/auth";
import { OtpService } from "../otp/otp.service";
import { AuthRepository } from "./auth.repository";
import { JwtPayload } from "./interfaces/jwt.interface";

@Injectable()
export class AuthService {
  public constructor(
    private readonly authRepository: AuthRepository,
    private readonly otpService: OtpService,
    private readonly jwtService: JwtService,
    private readonly messagingService: MessagingService,
  ) { }

  public async sendOtp(data: SendOtpRequest) {
    const { identifier, type } = data;

    let account: Account | null;

    if (type === AuthType.PHONE)
      account = await this.authRepository.findByPhone(identifier);
    else account = await this.authRepository.findByEmail(identifier);

    if (!account) {
      account = await this.authRepository.create({
        phone: type === AuthType.PHONE ? identifier : undefined,
        email: type === AuthType.EMAIL ? identifier : undefined,
      });

      await this.messagingService.createSystemChatRequested({
        userId: account.id
      });
    }
    const { code } = await this.otpService.send(identifier, type);

    await this.messagingService.creaceUsers({
      userId: account.id
    })

    await this.messagingService.otpRequested({
      identifier,
      type,
      code,
    });
    console.log("CODE: ", code);

    return { ok: true };
  }

  public async verifyOtp(data: VerifyOtpRequest) {
    const { identifier, code, type } = data;

    let account: Account | null;

    if (type === AuthType.PHONE) {
      account = await this.authRepository.findByPhone(identifier);
    } else account = await this.authRepository.findByEmail(identifier);

    const { accessToken, refreshToken } = await this.otpService.verify(
      identifier,
      code,
      type,
      account.id,
    );

    await this.messagingService.loginDetected({
      userId: account.id,
      date: new Date().toISOString(),
      device: "Unknown Device",
      service: "auth-service",
      geolocation: "Unknown",
    });

    return { accessToken, refreshToken };
  }

  public async refresh(data: RefreshRequest) {
    const { refreshToken } = data;

    try {
      const payload: JwtPayload =
        await this.jwtService.verifyAsync(refreshToken);
      const user = await this.authRepository.findById(payload.id);

      if (!user) {
        throw new Error();
      }

      return await this.otpService.refresh(user.id, refreshToken);
    } catch {
      throw new RpcException({
        code: RpcStatus.UNAUTHENTICATED,
        details: "Session expired or invalid",
      });
    }
  }
}
