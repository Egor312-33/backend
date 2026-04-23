import { Injectable } from "@nestjs/common";
import { CategoryRepository } from "./category.repository";
import { RpcException } from "@nestjs/microservices";
import {
  applyFieldMask,
  RpcStatus,
  toTimestamp,
} from "@trash-streamers/common";
import slugify from "slugify";
import {
  type DeleteCategoryRequest,
  Language,
  type UpdateCategoryRequest,
  type CheckAvailabilityCategoryRequest,
  type CreateCategoryRequest,
  type TargetType,
  type GetCategoryWithTranslationsRequest,
  type Category,
  type GetCategoriesRequest,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import { MessagingService } from "@/infrastructure/messaging/messaging.service";

@Injectable()
export class CategoryService {
  public constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly messagingService: MessagingService,
  ) {}

  private createSlug(title: string): string {
    return slugify(title, { lower: true, strict: true, trim: true });
  }

  public async checkAvailability(data: CheckAvailabilityCategoryRequest) {
    const { title } = data;

    const slug = this.createSlug(title);

    if (!slug) {
      return { isAvailable: false };
    }

    const isBusy = await this.categoryRepository.findBySlug(slug);
    return { isAvailable: !isBusy };
  }

  public async createCategory(data: CreateCategoryRequest) {
    const enTranslation = data.translations.find(
      (t) => t.language === Language.EN,
    );
    const slug = this.createSlug(
      enTranslation.title || data.translations[0].title,
    );

    const category = await this.categoryRepository.findBySlug(slug);

    if (category) {
      throw new RpcException({
        code: RpcStatus.ALREADY_EXISTS,
        message: `Category with slug "${slug}" already exists.`,
      });
    }

    const newCategory = await this.categoryRepository.create(data, slug);

    if (!newCategory) {
      throw new RpcException({
        code: RpcStatus.INTERNAL,
        details: "Error create Category",
      });
    }

    return {
      category: {
        ...newCategory,
        targets: newCategory.targets.map((t) => t.targetType as TargetType),
        translations: newCategory.translations.map((t) => ({
          ...t,
          language: t.language as Language,
        })),
        updatedAt: toTimestamp(newCategory.updatedAt) as any,
        createdAt: toTimestamp(newCategory.createdAt) as any,
      },
    };
  }

  public async getCategories(data: GetCategoriesRequest) {
    const { language, selectMask, targets } = data;

    const categories = await this.categoryRepository.getAllCategories(
      language,
      targets,
    );

    if (!categories) {
      throw new RpcException({
        code: RpcStatus.INTERNAL,
        details: "Error get all categories",
      });
    }

    const result = categories.map((category) => {
      const fullCategories = {
        ...category,
        targets: category.targets.map((t) => t.targetType as TargetType),
        translations: category.translations.map((t) => ({
          ...t,
          language: t.language as Language,
        })),
        updatedAt: toTimestamp(category.updatedAt),
        createdAt: toTimestamp(category.createdAt),
      };

      return applyFieldMask(fullCategories, selectMask.paths) as Category;
    });

    return {
      categories: result,
    };
  }

  public async deleteCategory(data: DeleteCategoryRequest) {
    const { slug } = data;

    const category = await this.categoryRepository.deleteCategory(slug);

    if (!category) {
      throw new RpcException({
        code: RpcStatus.INTERNAL,
        details: "Error delete Category",
      });
    }

    return { status: true };
  }

  public async updateCategory(data: UpdateCategoryRequest) {
    const { slug } = data;

    const category = await this.categoryRepository.findBySlug(slug);

    if (!category) {
      throw new RpcException({
        code: RpcStatus.ALREADY_EXISTS,
        message: `Category with slug "${slug}" already exists.`,
      });
    }

    const enTranslation = data.translations.find(
      (t) => t.language === Language.EN,
    );

    const newSlug = this.createSlug(
      enTranslation.title || data.translations[0].title,
    );

    const newCategory = await this.categoryRepository.updateCategory(
      data,
      newSlug,
    );

    if (!newCategory) {
      throw new RpcException({
        code: RpcStatus.INTERNAL,
        details: "Error update category",
      });
    }
    await this.messagingService.avatarDelete({
      url: category.thumbnailUrl,
    });
    return {
      category: {
        ...newCategory,
        targets: newCategory.targets.map((t) => t.targetType as TargetType),
        translations: newCategory.translations.map((t) => ({
          ...t,
          language: t.language as Language,
        })),
        updatedAt: toTimestamp(newCategory.updatedAt) as any,
        createdAt: toTimestamp(newCategory.createdAt) as any,
      },
    };
  }

  public async getAllLanguagesCategory(
    data: GetCategoryWithTranslationsRequest,
  ) {
    const { slug, selectMask } = data;

    const category =
      await this.categoryRepository.getCategoryWithTranslations(slug);

    if (!category) {
      throw new RpcException({
        code: RpcStatus.INTERNAL,
        details: "Error get category",
      });
    }

    const fullCategory = {
      ...category,
      targets: category.targets.map((t) => t.targetType),
      translations: category.translations.map((t) => ({
        ...t,
        language: t.language,
      })),
      updatedAt: toTimestamp(category.updatedAt),
      createdAt: toTimestamp(category.createdAt),
    };

    const result = applyFieldMask(fullCategory, selectMask.paths);

    return {
      category: result as Category,
    };
  }
}
