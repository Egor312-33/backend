import * as grpc from "@grpc/grpc-js";
import { Module } from '@nestjs/common';
import { GrpcModule } from '@trash-streamers/common';
import { getGrpcCertificates } from 'src/core/vault';
import { SystemChatsRmqController } from './system-chats.controller';
import { SystemChatsClientGrpc } from './system-chats.grpc';
import { SystemChatsResolver } from './system-chats.resolver';
import { SystemChatsService } from './system-chats.service';

@Module({
  controllers: [SystemChatsRmqController],
  imports: [GrpcModule.register(['SYSTEM_CHATS_PACKAGE'], {
    credentialsFactory: async () => {
      const certs = await getGrpcCertificates('gateway');
      return grpc.credentials.createSsl(
        Buffer.from(certs.ca),
        Buffer.from(certs.key),
        Buffer.from(certs.cert),
      );
    }
  })],
  providers: [SystemChatsResolver, SystemChatsService, SystemChatsClientGrpc],
})
export class SystemChatsModule { }
