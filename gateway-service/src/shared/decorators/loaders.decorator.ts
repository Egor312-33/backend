import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import type { LoadersContext } from "src/modules/dataloader/loaders.service";

export const Loaders = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): LoadersContext =>
    GqlExecutionContext.create(ctx).getContext().loaders,
);
