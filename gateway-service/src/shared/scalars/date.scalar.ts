import { Scalar, CustomScalar } from "@nestjs/graphql";
import { Kind, type ValueNode } from "graphql";

@Scalar("Date", () => Date)
export class DateScalar implements CustomScalar<string, Date> {
  description = "Date scalar that handles proto Timestamp { seconds, nanos }";

  serialize(value: unknown): string {
    if (value instanceof Date) {
      return value.toISOString();
    }

    if (value && typeof value === "object" && "seconds" in value) {
      const ts = value as { seconds: number; nanos?: number };
      const ms = Number(ts.seconds) * 1000 + (ts.nanos ?? 0) / 1_000_000;
      return new Date(ms).toISOString();
    }

    throw new Error(`DateScalar: cannot serialize ${typeof value}`);
  }

  parseValue(value: unknown): Date | null {
    if (typeof value === "string" || typeof value === "number") {
      return new Date(value);
    }
    return null;
  }

  parseLiteral(ast: ValueNode): Date | null {
    if (ast.kind === Kind.STRING || ast.kind === Kind.INT) {
      return new Date(ast.value);
    }
    return null;
  }
}
