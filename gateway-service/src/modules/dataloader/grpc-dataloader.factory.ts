import DataLoader from "dataloader";

interface HasId {
  id: string;
}

export function createBatchLoader<T extends HasId>(
  fetch: (ids: string[]) => Promise<T[]>,
  maxBatchSize = 100,
): DataLoader<string, T | null> {
  return new DataLoader<string, T | null>(
    async (ids) => {
      const items = await fetch([...ids]);
      const map = new Map(items.map((item) => [item.id, item]));
      return ids.map((id) => map.get(id) ?? null);
    },
    { maxBatchSize },
  );
}
