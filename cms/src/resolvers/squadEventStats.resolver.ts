import { events } from '@/generated-schema'
import { count, inArray, sql } from 'drizzle-orm'
import type { GraphQLResolveInfo } from 'graphql'
import type { Payload, PayloadRequest } from 'payload'

const monthExpr = sql<string | null>`to_char(${events.date}, 'YYYY-MM')`

export type SquadEventStatsResult = {
  totalEvents: number
  eventsByMonth: { month: string; count: number }[]
  eventsByType: { type: string; count: number }[]
}

export async function getSquadEventStats(
  payload: Payload,
  epochIds: number[],
): Promise<SquadEventStatsResult> {
  if (!epochIds.length) {
    return { totalEvents: 0, eventsByMonth: [], eventsByType: [] }
  }

  const rows = await payload.db.drizzle
    .select({ month: monthExpr, type: sql<string | null>`${events.type}`, count: count() })
    .from(events)
    .where(inArray(events.epoch, epochIds))
    .groupBy(sql`GROUPING SETS ((${monthExpr}), (${events.type}), ())`)
    .orderBy(monthExpr, events.type)

  const eventsByMonth: SquadEventStatsResult['eventsByMonth'] = []
  const eventsByType: SquadEventStatsResult['eventsByType'] = []
  let totalEvents = 0

  for (const { month, type, count: cnt } of rows) {
    if (month) eventsByMonth.push({ month, count: cnt })
    else if (type) eventsByType.push({ type, count: cnt })
    else totalEvents = cnt
  }

  return { totalEvents, eventsByMonth, eventsByType }
}

export async function squadEventStatsResolver(
  _obj: unknown,
  args: { epochIds: number[] },
  context: { req: PayloadRequest },
  _info: GraphQLResolveInfo,
) {
  return getSquadEventStats(context.req.payload, args.epochIds)
}
