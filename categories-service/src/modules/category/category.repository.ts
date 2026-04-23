import { Injectable } from "@nestjs/common";
import type {
  Category,
  Language,
  TargetType as PrismaTargetType,
} from "@prisma/generated/client";

import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import type {
  UpdateCategoryRequest,
  CreateCategoryRequest,
  TargetType,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import type { CategoryGetPayload } from "@prisma/generated/models";

type CategoryWithRelations = CategoryGetPayload<{
  include: { targets: true; translations: true };
}>;

@Injectable()
export class CategoryRepository {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findBySlug(slug: string): Promise<Category | null> {
    return this.prismaService.category.findUnique({
      where: { slug },
    });
  }

  public async create(
    data: CreateCategoryRequest,
    slug: string,
  ): Promise<CategoryWithRelations> {
    return this.prismaService.category.create({
      data: {
        slug,
        thumbnailUrl: data.thumbnailUrl,
        targets: {
          create: data.targets.map((target) => ({
            targetType: target as PrismaTargetType,
          })),
        },
        translations: {
          create: data.translations.map((trans) => ({
            language: trans.language as Language,
            title: trans.title,
            description: trans.description,
          })),
        },
      },
      include: {
        targets: true,
        translations: true,
      },
    });
  }

  public async getAllCategories(
    language: string,
    targets?: TargetType[],
  ): Promise<CategoryWithRelations[]> {
    return this.prismaService.category.findMany({
      where: {
        targets: targets?.length
          ? {
              some: {
                targetType: { in: targets as PrismaTargetType[] },
              },
            }
          : undefined,
      },
      include: {
        targets: true,
        translations: {
          where: {
            language: language as Language,
          },
        },
      },
    });
  }

  public async deleteCategory(slug: string): Promise<boolean> {
    await this.prismaService.category.delete({
      where: { slug },
    });

    return true;
  }

  public async updateCategory(
    data: UpdateCategoryRequest,
    newSlug: string,
  ): Promise<CategoryWithRelations> {
    return await this.prismaService.category.update({
      where: {
        slug: data.slug,
      },
      data: {
        thumbnailUrl: data.thumbnailUrl,
        slug: newSlug,
        translations: {
          deleteMany: {},
          create: data.translations.map((t) => ({
            language: t.language as Language,
            title: t.title,
            description: t.description,
          })),
        },
      },
      include: {
        translations: true,
        targets: true,
      },
    });
  }

  public async getCategoryWithTranslations(
    slug: string,
  ): Promise<CategoryWithRelations> {
    return await this.prismaService.category.findUnique({
      where: { slug },
      include: {
        targets: true,
        translations: true,
      },
    });
  }
}
