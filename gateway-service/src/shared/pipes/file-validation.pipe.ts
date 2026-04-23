import {
  type ArgumentMetadata,
  BadRequestException,
  Injectable,
  type PipeTransform,
} from "@nestjs/common";
import { ReadStream } from "fs";
import { validateFileFormat, validateFileSize } from "../utils/file.utils";

@Injectable()
abstract class BaseFileValidationPipe implements PipeTransform {
  protected async validateFile(value: any): Promise<any> {
    const { filename, createReadStream } = value;

    const fileStream = createReadStream() as ReadStream;

    const allowedFormats = ["jpg", "jpeg", "png", "webp", "gif"];
    const isFileFormatValid = validateFileFormat(filename, allowedFormats);

    if (!isFileFormatValid) {
      throw new BadRequestException("Неподдерживаемый формат файла");
    }

    const isFileSizeValid = await validateFileSize(
      fileStream,
      10 * 1024 * 1024,
    );

    if (!isFileSizeValid) {
      throw new BadRequestException("Размер файла превышает 10 МБ");
    }

    return value;
  }

  abstract transform(value: any, metadata: ArgumentMetadata): Promise<any>;
}

@Injectable()
export class FileValidationPipe extends BaseFileValidationPipe {
  async transform(value: any, metadata: ArgumentMetadata) {
    if (!value || !value.filename) {
      throw new BadRequestException("Файл не загружен");
    }
    return this.validateFile(value);
  }
}

@Injectable()
export class OptionalFileValidationPipe extends BaseFileValidationPipe {
  async transform(value: any, metadata: ArgumentMetadata) {
    if (!value || !value.filename) {
      return undefined;
    }
    return this.validateFile(value);
  }
}
