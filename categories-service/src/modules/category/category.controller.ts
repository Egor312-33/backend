import { Controller } from "@nestjs/common";
import { CategoryService } from "./category.service";
import { GrpcMethod } from "@nestjs/microservices";
import type {
  CheckAvailabilityCategoryRequest,
  CheckAvailabilityCategoryResponse,
  CreateCategoryRequest,
  CreateCategoryResponse,
  DeleteCategoryRequest,
  DeleteCategoryResponse,
  GetCategoriesRequest,
  GetCategoriesResponse,
  GetCategoryWithTranslationsRequest,
  GetCategoryWithTranslationsResponse,
  UpdateCategoryRequest,
  UpdateCategoryResponse,
} from "@trash-streamers/contracts/dist/gen/ts/category";

@Controller()
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @GrpcMethod("CategoryService", "CheckAvailabilityCategory")
  public async CheckAvailabilityCategory(
    data: CheckAvailabilityCategoryRequest,
  ): Promise<CheckAvailabilityCategoryResponse> {
    return await this.categoryService.checkAvailability(data);
  }

  @GrpcMethod("CategoryService", "createCategory")
  public async createCategory(
    data: CreateCategoryRequest,
  ): Promise<CreateCategoryResponse> {
    return await this.categoryService.createCategory(data);
  }

  @GrpcMethod("CategoryService", "getCategories")
  public async getCategories(
    data: GetCategoriesRequest,
  ): Promise<GetCategoriesResponse> {
    return await this.categoryService.getCategories(data);
  }

  @GrpcMethod("CategoryService", "updateCategory")
  public async updateCategory(
    data: UpdateCategoryRequest,
  ): Promise<UpdateCategoryResponse> {
    return await this.categoryService.updateCategory(data);
  }

  @GrpcMethod("CategoryService", "deleteCategory")
  public async deleteCategory(
    data: DeleteCategoryRequest,
  ): Promise<DeleteCategoryResponse> {
    return await this.categoryService.deleteCategory(data);
  }

  @GrpcMethod("CategoryService", "getCategoryWithTranslations")
  public async getCategoryWithTranslations(
    data: GetCategoryWithTranslationsRequest,
  ): Promise<GetCategoryWithTranslationsResponse> {
    return await this.categoryService.getAllLanguagesCategory(data);
  }
}
