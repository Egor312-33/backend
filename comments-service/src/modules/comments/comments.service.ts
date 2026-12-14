import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { RpcStatus } from '@trash-streamers/common';
import type { Comment } from '@trash-streamers/contracts/dist/gen/ts/comments';
import type {
  DeleteCommentResponse,
  GetCommentsResponse,
} from '@trash-streamers/contracts/dist/gen/ts/comments';
import type { Comment as CommentRow } from '@prisma/generated/client';
import { CommentsRepository, PageCursor } from './comments.repository';
import type {
  CreateCommentInput,
  DeleteCommentInput,
  GetCommentsInput,
} from './comments.schemas';

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 1000;
const CURSOR_PATTERN = /^(\d{1,15})\.([A-Za-z0-9_-]{1,36})$/;

@Injectable()
export class CommentsService {
  public constructor(private readonly repository: CommentsRepository) {}

  public async createComment(data: CreateCommentInput): Promise<Comment> {
    if (data.parentId) {
      const parent = await this.repository.findById(data.parentId);

      if (
        !parent ||
        parent.targetType !== data.targetType ||
        parent.targetId !== data.targetId
      ) {
        this.invalid('invalid parent_id');
      }
    }

    const row = await this.repository.create({
      id: data.commentId,
      targetType: data.targetType,
      targetId: data.targetId,
      userId: data.userId,
      text: data.text,
      parentId: data.parentId || null,
    });

    if (row.userId !== data.userId) {
      throw new RpcException({
        code: RpcStatus.ALREADY_EXISTS,
        details: 'comment id is already taken',
      });
    }

    return this.toComment(row, data.userId);
  }

  public async deleteComment(
    data: DeleteCommentInput,
  ): Promise<DeleteCommentResponse> {
    const affected = await this.repository.markDeleted({
      id: data.commentId,
      userId: data.userId,
    });

    if (affected === 0) {
      const existing = await this.repository.findById(data.commentId);

      if (existing && existing.userId !== data.userId) {
        throw new RpcException({
          code: RpcStatus.PERMISSION_DENIED,
          details: 'not the author of the comment',
        });
      }
    }

    return { deleted: true };
  }

  public async getComments(
    params: GetCommentsInput,
  ): Promise<GetCommentsResponse> {
    const { targetType, targetId, pageToken, pageSize, userId } = params;

    const limit = Math.min(pageSize || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);

    const rows = await this.repository.findPage({
      targetType,
      targetId,
      cursor: pageToken ? this.decodePageToken(pageToken) : undefined,
      take: limit + 1,
    });

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;

    return {
      comments: items.map((row) => this.toComment(row, userId)),
      nextPageToken: hasMore
        ? this.encodePageToken(items[items.length - 1])
        : '',
    };
  }

  private toComment(row: CommentRow, viewerId: string): Comment {
    return {
      id: row.id,
      userId: row.userId,
      text: row.text,
      parentId: row.parentId ?? '',
      isMine: viewerId !== '' && row.userId === viewerId,
      createdAt: row.createdAt,
    };
  }

  private invalid(details: string): never {
    throw new RpcException({ code: RpcStatus.INVALID_ARGUMENT, details });
  }

  private encodePageToken(row: PageCursor): string {
    return Buffer.from(`${row.createdAt.getTime()}.${row.id}`, 'utf8').toString(
      'base64url',
    );
  }

  private decodePageToken(token: string): PageCursor {
    const match = CURSOR_PATTERN.exec(
      Buffer.from(token, 'base64url').toString('utf8'),
    );

    if (!match) {
      this.invalid('invalid page_token');
    }

    return { createdAt: new Date(Number(match[1])), id: match[2] };
  }
}
