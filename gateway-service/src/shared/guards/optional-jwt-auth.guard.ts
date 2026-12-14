import { UseGuards, type ExecutionContext } from '@nestjs/common'
import { GqlExecutionContext } from '@nestjs/graphql'
import { AuthGuard } from '@nestjs/passport';

/**
 * Мягкий guard: валидирует JWT, если он передан, но не бросает Unauthorized.
 * Пользователь = null для анонимных запросов (публичные данные + опциональная личность).
 */
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
    public getRequest(context: ExecutionContext) {
        const ctx = GqlExecutionContext.create(context);
        return ctx.getContext().req;
    }

    public handleRequest<TUser = unknown>(_err: unknown, user: TUser | null | undefined): TUser | null {
        return (user as TUser) ?? null;
    }
}
