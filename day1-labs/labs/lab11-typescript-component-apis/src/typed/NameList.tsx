import type { HasId } from './types';

/** Generic: works for any T that has an id and a name. T is inferred from `items`. */
export function NameList<T extends HasId & { name: string }>({ items }: { items: readonly T[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}
