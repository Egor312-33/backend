import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CommentStatus } from '@prisma/generated/enums';
import type { Comment, TargetType } from '@prisma/generated/client';

export interface CreateCommentData {
  id: string;
  targetType: TargetType;
  targetId: string;
  userId: string;
  text: string;
  parentId?: string | null;
}

export interface PageCursor {
  createdAt: Date;
  id: string;
}

export interface FindPageParams {
  targetType: TargetType;
  targetId: string;
  cursor?: PageCursor;
  take: number;
}

@Injectable()
export class CommentsRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async create(data: CreateCommentData): Promise<Comment> {
    await this.prisma.comment.createMany({
      data: [{ ...data, parentId: data.parentId ?? null }],
      skipDuplicates: true,
    });

    return await this.prisma.comment.findUniqueOrThrow({
      where: { id: data.id },
    });
  }

  public async markDeleted(params: {
    id: string;
    userId: string;
  }): Promise<number> {
    const result = await this.prisma.comment.updateMany({
      where: {
        id: params.id,
        userId: params.userId,
        status: { not: CommentStatus.DELETED },
      },
      data: { status: CommentStatus.DELETED },
    });

    return result.count;
  }

  public async findById(id: string): Promise<Comment | null> {
    return await this.prisma.comment.findUnique({ where: { id } });
  }

  public async findPage(params: FindPageParams): Promise<Comment[]> {
    const { cursor } = params;

    return await this.prisma.comment.findMany({
      where: {
        targetType: params.targetType,
        targetId: params.targetId,
        status: CommentStatus.ACTIVE,
        ...(cursor && {
          OR: [
            { createdAt: { lt: cursor.createdAt } },
            { createdAt: cursor.createdAt, id: { lt: cursor.id } },
          ],
        }),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: params.take,
    });
  }
}
