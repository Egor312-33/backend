import { ConfigService } from "@nestjs/config";
import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import { PinoLogger } from "nestjs-pino";
import { Protected } from "src/shared/decorators";
import { GqlContext } from "src/shared/types/gql-context.types";
import { UserModel } from "../users/models/user.model";
import { AuthClientGrpc } from "./auth.grpc";
import { SendOtpInput, SendOtpPayload } from "./inputs/send-otp.input";
import { VerifyOtpInput, VerifyOtpPayload } from "./inputs/verify-otp.input";

@Resolver(() => UserModel)
export class AuthResolver {
  public constructor(
    private readonly authClient: AuthClientGrpc,
    private readonly configService: ConfigService,
    private readonly logger: PinoLogger,
  ) {}
  private get publicCookieOptions() {
    return {
      httpOnly: false,
      secure: this.configService.get("NODE_ENV") !== "development",
      domain: this.configService.getOrThrow<string>("COOKIES_DOMAIN"),
      sameSite: "lax" as const,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    };
  }
  @Mutation(() => SendOtpPayload, {
    name: "sendOtp",
    description:
      "Sends a one-time password (OTP) to the provided email or phone number.",
  })
  public async SendOtp(@Args("input") input: SendOtpInput) {
    this.logger.error(
      {
        service: "gateway",
        message: "method SendOtp error",
      },
      "Ошибка вызова метода sendOtp",
    );
    // this.logger.error({
    //  service: "gateway",
    //  message: "Database connection failed",
    // }, "Wazuh Test Alert Triggered");
    return this.authClient.call("sendOtp", input);
  }

  @Mutation(() => VerifyOtpPayload, {
    name: "verifyOtp",
    description:
      "Verifies the OTP and sets a secure refresh token cookie. Returns an access token.",
  })
  public async VerifyOtp(
    @Args("input") input: VerifyOtpInput,
    @Context() { res }: GqlContext,
  ) {
    const { accessToken, refreshToken } = await this.authClient.call(
      "verifyOtp",
      input,
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: this.configService.get("NODE_ENV") !== "development",
      domain: this.configService.getOrThrow<string>("COOKIES_DOMAIN"),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.cookie("is_logged_in", "true", this.publicCookieOptions);
    return { accessToken };
  }

  @Mutation(() => VerifyOtpPayload, {
    name: "refreshTokens",
    description:
      "Issues a new access token using the refresh token from cookies.",
  })
  public async refresh(@Context() { res, req }: GqlContext) {
    const refreshToken = req.cookies?.refreshToken;

    const { accessToken, refreshToken: newRefreshToken } =
      await this.authClient.call("refresh", { refreshToken });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: this.configService.get("NODE_ENV") !== "development",
      domain: this.configService.getOrThrow<string>("COOKIES_DOMAIN"),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.cookie("is_logged_in", "true", this.publicCookieOptions);
    return { accessToken };
  }

  @Mutation(() => Boolean)
  public async loginByPassword() {
    return true;
  }

  @Protected()
  @Query(() => Boolean)
  public async telegramInit() {
    return true;
  }

  @Protected()
  @Query(() => Boolean)
  public async testInit() {
    return true;
  }

  @Mutation(() => Boolean, {
    name: "logoutUser",
    description: "Clears the refresh token cookie and logs the user out.",
  })
  public async logout(@Context() { res }: GqlContext) {
    res.cookie("refreshToken", "", {
      httpOnly: true,
      secure: this.configService.get("NODE_ENV") !== "development",
      domain: this.configService.getOrThrow<string>("COOKIES_DOMAIN"),
      sameSite: "lax",
      expires: new Date(0),
    });
    res.cookie("is_logged_in", "", {
      ...this.publicCookieOptions,
      expires: new Date(0),
    });
    return true;
  }
}
