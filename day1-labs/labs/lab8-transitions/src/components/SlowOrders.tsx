import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';

const ROWS = 400;
const MS_PER_ROW = 1.5; // 400 × 1.5 ms ≈ 600 ms to render this tab

/** An intentionally slow tab: 400 order rows, each ~1.5 ms to render. */
export const SlowOrders = memo(function SlowOrders() {
  return (
    <div className="stack">
      <p className="small muted">{ROWS} orders. Rendering this tab takes ≈ {Math.round(ROWS * MS_PER_ROW)} ms.</p>
      <ul className="list-plain small" style={{ maxHeight: 300, overflow: 'auto' }}>
        {Array.from({ length: ROWS }, (_, i) => (
          <SlowOrderRow key={i} index={i} />
        ))}
      </ul>
    </div>
  );
});

function SlowOrderRow({ index }: { index: number }) {
  busyWait(MS_PER_ROW);
  return (
    <li>
      Order #{(10_000 + index).toString()} · {['paid', 'shipped', 'pending'][index % 3]} · ${((index * 37) % 500) + 20}.00
    </li>
  );
}

export function OverviewTab() {
  return <p>Overview: fast tab, renders instantly.</p>;
}

export function ContactTab() {
  return <p>Contact: support@shopops.example · fast tab, renders instantly.</p>;
}
