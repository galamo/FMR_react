import { useCallback, useState } from 'react';
import { items } from './data';
import { PlainRow, Row } from './Row';

const FIRST_20 = items.slice(0, 20);

/** ✅ memo Row + a stable onSelect (useCallback) + `selected` as a boolean per row. */
export function SelectableList() {
  const [ticks, setTicks] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const onSelect = useCallback((id: string) => setSelectedId(id), []);

  return (
    <section className="card stack" aria-label="memo and useCallback">
      <h2>
        memo and useCallback <span className="badge badge-success">rows skip</span>
      </h2>
      <button type="button" className="btn btn-primary" onClick={() => setTicks((t) => t + 1)}>
        Parent ticks: {ticks}
      </button>
      <ul className="list-plain small">
        {FIRST_20.map((item) => (
          <Row key={item.id} id={item.id} label={item.name} selected={item.id === selectedId} onSelect={onSelect} />
        ))}
      </ul>
      <p className="demo-note">Parent ticks: no row re-renders. Select: only the new and the previously selected row re-render.</p>
    </section>
  );
}

/** ❌ No memo and a new inline callback on every render: every tick re-renders all 20 rows. */
export function SelectableListPlain() {
  const [ticks, setTicks] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <section className="card stack" aria-label="No memo">
      <h2>
        No memo, inline callback <span className="badge badge-danger">all rows render</span>
      </h2>
      <button type="button" className="btn btn-primary" onClick={() => setTicks((t) => t + 1)}>
        Parent ticks: {ticks}
      </button>
      <ul className="list-plain small">
        {FIRST_20.map((item) => (
          <PlainRow key={item.id} id={item.id} label={item.name} selected={item.id === selectedId} onSelect={(id) => setSelectedId(id)} />
        ))}
      </ul>
      <p className="demo-note">Every tick re-renders all 20 rows (and memo alone would not help: the inline onSelect is new each time).</p>
    </section>
  );
}
