import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { CategoryServiceClient } from "@trash-streamers/contracts/dist/gen/ts/category";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class CategoryClientGrpc extends AbstractGrpcClient<CategoryServiceClient> {
  public constructor(@InjectGrpcClient("CATEGORY_PACKAGE") client: ClientGrpc) {
    super(client, "CategoryService");
  }
}
