import {
  DeleteObjectCommand,
  type DeleteObjectCommandInput,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  type PutObjectCommandInput,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Readable } from "stream";

@Injectable()
export class StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;

  public constructor(private readonly configService: ConfigService) {
    this.client = new S3Client({
      endpoint: this.configService.getOrThrow<string>("S3_ENDPOINT"),
      region: this.configService.getOrThrow<string>("S3_REGION"),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>("S3_ACCESS_KEY_ID"),
        secretAccessKey: this.configService.getOrThrow<string>(
          "S3_SECRET_ACCESS_KEY",
        ),
      },
      forcePathStyle: true,
    });

    this.bucket = this.configService.getOrThrow<string>("S3_BUCKET_NAME");
  }

  public async upload(
    body: Buffer | Readable,
    key: string,
    mimetype: string,
    isPublic: boolean = true,
  ) {
    const command: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
      Body: body,
      ContentType: mimetype,
      ACL: isPublic ? "public-read" : "private",
    };

    try {
      await this.client.send(new PutObjectCommand(command));
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  public async remove(key: string) {
    const command: DeleteObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
    };

    try {
      await this.client.send(new DeleteObjectCommand(command));
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  public async getPresignedSignedUrl(key: string) {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.client, command, {
        expiresIn: 60 * 60 * 24, // 24 hours
      });

      return { url };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  public async getUploadPresignedUrl(key: string, contentType: string) {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
      });

      const url = await getSignedUrl(this.client, command, {
        expiresIn: 3600,
      });

      return { url, key };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  public async getBlobs(prefix: string) {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
      });

      const response = await this.client.send(command);
      return {
        blobs: (response.Contents || []).map((item) => ({
          name: item.Key,
        })),
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
}
