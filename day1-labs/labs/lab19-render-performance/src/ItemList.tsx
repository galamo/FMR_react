import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';
import type { Item } from './data';

/** Each row costs ~0.1 ms on purpose, so 3000 rows ≈ 300 ms: slow enough to feel. */
function SlowItem({ name }: { name: string }) {
  busyWait(0.1);
  return <li>{name}</li>;
}

/** memo: an urgent render that does not change `list` skips all 3000 rows. */
export const ItemList = memo(function ItemList({ list }: { list: readonly Item[] }) {
  return (
    <>
      <p className="small muted">{list.length} matches</p>
      <ul className="small" style={{ maxHeight: 280, overflow: 'auto', margin: 0 }}>
        {list.map((item) => (
          <SlowItem key={item.id} name={item.name} />
        ))}
      </ul>
    </>
  );
});
