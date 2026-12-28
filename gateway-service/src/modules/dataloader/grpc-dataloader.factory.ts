import DataLoader from "dataloader";

export function createBatchLoader<T>(
  fetch: (ids: string[]) => Promise<T[]>,
  keyOf: (item: T) => string,
  maxBatchSize = 100,
): DataLoader<string, T | null> {
  return new DataLoader<string, T | null>(
    async (ids) => {
      const items = await fetch([...ids]);
      const map = new Map(items.map((item) => [keyOf(item), item]));
      return ids.map((id) => map.get(id) ?? null);
    },
    { maxBatchSize },
  );
}
