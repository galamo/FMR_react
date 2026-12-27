import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';

const ITEMS = Array.from({ length: 10 }, (_, i) => `Order ${i + 1}`);

function Row({ name, selected }: { name: string; selected: boolean }) {
  busyWait(8);
  return <li>{selected ? <strong>{name} (selected)</strong> : name}</li>;
}

const MemoRow = memo(Row);

/** Ten rows, 8 ms each. With memo, only the rows whose props changed render. */
export function SlowList({ selected, useMemoRows }: { selected: number; useMemoRows: boolean }) {
  const Item = useMemoRows ? MemoRow : Row;
  return (
    <ul>
      {ITEMS.map((name, i) => (
        <Item key={name} name={name} selected={i === selected} />
      ))}
    </ul>
  );
}
