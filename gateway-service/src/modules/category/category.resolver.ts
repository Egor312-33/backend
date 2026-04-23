import { Args, Info, Mutation, Query, Resolver } from "@nestjs/graphql";
import { CategoryClientGrpc } from "./category.grpc";
import { Lang, Protected } from "src/shared/decorators";
import { CategoryModel } from "./models/category.model";
import { checkAvailabilityCategoryPayload } from "./payload/check-availability-category.payload";
import {
  type Language,
  TargetType,
} from "@trash-streamers/contracts/dist/gen/ts/category";
import { MediaClientGrpc } from "../media/media.grpc";
import { FileUpload, GraphQLUpload } from "graphql-upload-ts";
import {
  FileValidationPipe,
  OptionalFileValidationPipe,
} from "src/shared/pipes/file-validation.pipe";
import { CreateCategoryInput } from "./inputs/create-category-video.input";
import type { Readable } from "stream";
import { Folder } from "@trash-streamers/contracts/dist/gen/ts/media";
import { nanoid } from "nanoid";
import { timestampToDate } from "@trash-streamers/common";
import { DeleteCategoryPayload } from "./payload/delete-category.payload";
import { UpdateCategoryInput } from "./inputs/update-category.Input";
import type { GraphQLResolveInfo } from "graphql";
import { getTopLevelFields } from "src/shared/utils";

@Resolver()
export class CategoryResolver {
  constructor(
    private readonly categoryClient: CategoryClientGrpc,
    private readonly mediadClient: MediaClientGrpc,
  ) {}

  @Protected()
  @Query(() => checkAvailabilityCategoryPayload, {
    name: "checkAvailabilityCategory",
  })
  public async checkAvailabilityCategory(@Args("slug") title: string) {
    const response = await this.categoryClient.call(
      "checkAvailabilityCategory",
      {
        title: title,
      },
    );
    return {
      isAvailable: response.isAvailable,
    };
  }

  @Protected()
  @Mutation(() => CategoryModel, { name: "createCategoryVideo" })
  public async createCategoryVideo(
    @Args("input") input: CreateCategoryInput,
    @Args(
      "image",
      {
        type: () => GraphQLUpload,
        description: "Файл обложка категории (изображение или GIF)",
      },
      FileValidationPipe,
    )
    avatar: FileUpload,
  ) {
    const stream = avatar.createReadStream() as Readable;
    const buffer = Buffer.concat(await stream.toArray());

    const imageId = nanoid();

    const media = await this.mediadClient.call("uploadImage", {
      fileName: imageId,
      folder: Folder.CATEGORY,
      contentType: avatar.mimetype,
      data: buffer,
      resizeWidth: 360,
      resizeHeight: 560,
    });

    const response = await this.categoryClient.call("createCategory", {
      targets: [TargetType.VIDEO],
      thumbnailUrl: media.key,
      translations: input.translations,
    });

    const categoryData = response.category;

    return {
      ...categoryData,
      createdAt: timestampToDate(categoryData!.createdAt),
      updatedAt: timestampToDate(categoryData!.updatedAt),
    };
  }

  @Query(() => [CategoryModel], { name: "getCategories" })
  public async getCategories(
    @Lang() language: Language,
    @Info() info: GraphQLResolveInfo,
    @Args("targets", { type: () => [TargetType], nullable: true })
    targets?: TargetType[],
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.categoryClient.call("getCategories", {
      language: language,
      selectMask: {
        paths: selectFields,
      },
      targets: targets ?? [],
    });

    return response.categories.map((category) => ({
      ...category,
      createdAt: timestampToDate(category.createdAt),
      updatedAt: timestampToDate(category.updatedAt),
    }));
  }

  @Protected()
  @Mutation(() => DeleteCategoryPayload, { name: "deleteCategory" })
  public async deleteCategory(@Args("slug") slug: string) {
    const response = await this.categoryClient.call("deleteCategory", {
      slug,
    });

    return {
      status: response.status,
    };
  }

  @Protected()
  @Mutation(() => CategoryModel)
  public async updateCategory(
    @Args("slug") slug: string,
    @Args("input") input: UpdateCategoryInput,
    @Args(
      "image",
      {
        type: () => GraphQLUpload,
        nullable: true,
        description: "Файл обложка категории (изображение или GIF)",
      },
      OptionalFileValidationPipe,
    )
    avatar?: FileUpload,
  ) {
    let newThumbnailUrl: string | undefined;
    if (avatar) {
      const stream = avatar.createReadStream() as Readable;
      const buffer = Buffer.concat(await stream.toArray());

      const imageId = nanoid();

      const media = await this.mediadClient.call("uploadImage", {
        fileName: imageId,
        folder: Folder.CATEGORY,
        contentType: avatar.mimetype,
        data: buffer,
        resizeWidth: 360,
        resizeHeight: 560,
      });

      newThumbnailUrl = media.key;
    }
    const response = await this.categoryClient.call("updateCategory", {
      slug,
      thumbnailUrl: newThumbnailUrl,
      ...input,
    });

    return {
      ...response.category,
      createdAt: timestampToDate(response.category!.createdAt),
      updatedAt: timestampToDate(response.category!.updatedAt),
    };
  }

  
  @Protected()
  @Query(() => CategoryModel, { name: "getCategoryWithTranslations" })
  public async getCategoryWithTranslations(
    @Args("slug") slug: string,
    @Info() info: GraphQLResolveInfo,
  ) {
    const selectFields = getTopLevelFields(info);

    const response = await this.categoryClient.call(
      "getCategoryWithTranslations",
      {
        slug,
        selectMask: {
          paths: selectFields,
        },
      },
    );

    return {
      ...response.category,
      createdAt: timestampToDate(response.category!.createdAt),
      updatedAt: timestampToDate(response.category!.updatedAt),
    };
  }
}
