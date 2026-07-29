import {
  ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { grpcToHttpStatus } from "../utils";
import { GraphQLError } from "graphql";

@Catch()
export class GrpcExceptionFilter implements ExceptionFilter {
  public catch(exception: any, host: ArgumentsHost) {
    if (this.isGrpcError(exception)) {
      const status = grpcToHttpStatus[exception.code] || 500;

      return new GraphQLError(exception.details || "gRPC error", {
        extensions: {
          code: exception.code,
          httpStatus: status,
        },
      });
    }

    if (exception instanceof HttpException) {
      return new GraphQLError(exception.message, {
        extensions: {
          httpStatus: exception.getStatus(),
          code: exception.name,
        },
      });
    }
    return new GraphQLError("Internal Server Error", {
      extensions: {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        debug: exception?.message,
        stack: exception?.stack,
      },
    });
  }

  private isGrpcError(exception: any) {
    return (
      typeof exception === "object" &&
      "code" in exception &&
      "details" in exception
    );
  }
}
