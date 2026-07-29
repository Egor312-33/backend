import { enum_stream_grids_type, stream_grids, stream_grids_participants } from '@/generated-schema'
import { and, eq, inArray, sql } from 'drizzle-orm'
import type { GraphQLResolveInfo } from 'graphql'
import type { Payload, PayloadRequest } from 'payload'

const GRID_TYPES = enum_stream_grids_type.enumValues
type GridType = (typeof GRID_TYPES)[number]

export type GridCountsResult = Record<GridType, number>

export async function getGridCounts(
  payload: Payload,
  streamerId: number,
): Promise<GridCountsResult> {
  const rows = await payload.db.drizzle
    .select({ type: stream_grids.type, count: sql<number>`count(distinct ${stream_grids.id})` })
    .from(stream_grids)
    .innerJoin(
      stream_grids_participants,
      and(
        eq(stream_grids_participants._parentID, stream_grids.id),
        eq(stream_grids_participants.streamer, streamerId),
      ),
    )
    .where(inArray(stream_grids.type, GRID_TYPES))
    .groupBy(stream_grids.type)

  const countsByType = new Map(rows.map((row) => [row.type, Number(row.count)]))
  const base = Object.fromEntries(
    GRID_TYPES.map((t) => [t, countsByType.get(t) ?? 0]),
  ) as GridCountsResult
  return base
}

export async function gridCountsResolver(
  _obj: unknown,
  args: { streamerId: number },
  context: { req: PayloadRequest },
  _info: GraphQLResolveInfo,
) {
  return getGridCounts(context.req.payload, args.streamerId)
}
