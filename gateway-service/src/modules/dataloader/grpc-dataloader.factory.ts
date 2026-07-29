// shared/dataloader/grpc-dataloader.factory.ts
import DataLoader from "dataloader";

interface GrpcClient {
  call(method: string, data: { ids: string[] }): Promise<Record<string, any>>;
}

interface HasId {
  id: string;
}

export function createGrpcDataLoader<T extends HasId>(
  client: GrpcClient,
  method: string,
  responseKey: string,
): DataLoader<string, T | null> {
  return new DataLoader<string, T | null>(async (ids: readonly string[]) => {
    const response = await client.call(method, { ids: [...ids] });
    const items: T[] = response[responseKey] ?? [];

    const map = new Map<string, T>(items.map((item) => [item.id, item]));

    return ids.map((id) => map.get(id) ?? null);
  });
}
