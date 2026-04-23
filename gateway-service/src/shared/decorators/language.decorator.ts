import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { Language } from "@trash-streamers/contracts/dist/gen/ts/category";

export const Lang = createParamDecorator(
  (data: unknown, context: ExecutionContext): Language => {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req;

    const languageFromCookie = req.cookies?.["language"];

    if (
      languageFromCookie &&
      Object.values(Language).includes(languageFromCookie.toUpperCase())
    ) {
      return languageFromCookie.toUpperCase();
    }

    return Language.RU;
  },
);
