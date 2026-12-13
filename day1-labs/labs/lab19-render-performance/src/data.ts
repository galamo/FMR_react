export type Item = { id: string; name: string };

/** 3000 items, built once at module scope: Item 0001 … Item 3000. */
export const items: readonly Item[] = Array.from({ length: 3000 }, (_, i) => ({
  id: String(i + 1),
  name: `Item ${String(i + 1).padStart(4, '0')}`,
}));

export function filterItems(query: string): Item[] {
  const q = query.toLowerCase();
  return items.filter((item) => item.name.toLowerCase().includes(q));
}
