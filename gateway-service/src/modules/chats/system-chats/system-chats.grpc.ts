import { Injectable } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { InjectGrpcClient } from "@trash-streamers/common";
import type { SystemChatsServiceClient } from "@trash-streamers/contracts/dist/gen/ts/system-chats";
import { AbstractGrpcClient } from "src/shared/grpc";

@Injectable()
export class SystemChatsClientGrpc extends AbstractGrpcClient<SystemChatsServiceClient> {
    public constructor(@InjectGrpcClient("SYSTEM_CHATS_PACKAGE") client: ClientGrpc) {
        super(client, "SystemChatsService");
    }
}
