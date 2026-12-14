import type { PipeTransform } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { RpcStatus } from '@trash-streamers/common';
import { z } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  public constructor(private readonly schema: z.ZodType) {}

  public transform(value: unknown): unknown {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      throw new RpcException({
        code: RpcStatus.INVALID_ARGUMENT,
        details: z.prettifyError(result.error),
      });
    }

    return result.data;
  }
}
