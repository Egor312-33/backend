import { z } from 'zod';
import { TargetType } from '@prisma/generated/enums';
import type {
  CreateCommentRequest,
  DeleteCommentRequest,
  GetCommentsRequest,
} from '@trash-streamers/contracts/dist/gen/ts/comments';

const targetType = z.enum(TargetType);
const requiredId = z.string().min(1);

export const createCommentSchema = z.object({
  commentId: z.nanoid(),
  targetType,
  targetId: requiredId,
  userId: requiredId,
  text: z.string().trim().min(1).max(1000),
  parentId: z.string(),
}) satisfies z.ZodType<unknown, CreateCommentRequest>;

export const getCommentsSchema = z.object({
  targetType,
  targetId: requiredId,
  userId: z.string(),
  pageToken: z.string(),
  pageSize: z.int32().min(0),
}) satisfies z.ZodType<unknown, GetCommentsRequest>;

export const deleteCommentSchema = z.object({
  commentId: z.nanoid(),
  targetType,
  userId: requiredId,
}) satisfies z.ZodType<unknown, DeleteCommentRequest>;

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type DeleteCommentInput = z.infer<typeof deleteCommentSchema>;
export type GetCommentsInput = z.infer<typeof getCommentsSchema>;
