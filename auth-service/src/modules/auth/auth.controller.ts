import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { GrpcMethod } from '@nestjs/microservices';
import type { RefreshRequest, RefreshResponse, SendOtpRequest, SendOtpResponse, VerifyOtpRequest, VerifyOtpResponse } from '@trash-streamers/contracts/dist/gen/ts/auth'

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @GrpcMethod('AuthService', 'SendOtp')
  public async SendOtpMetod(data: SendOtpRequest): Promise<SendOtpResponse> {
    return await this.authService.sendOtp(data)
  }

  @GrpcMethod('AuthService', 'VerifyOtp')
  public async VerifyOtpMetod(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return this.authService.verifyOtp(data)
  }

  @GrpcMethod('AuthService', 'Refresh')
  public async RefreshMethod(data: RefreshRequest): Promise<RefreshResponse> {
    return this.authService.refresh(data)
  }
}
