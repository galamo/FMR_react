import { useState, useTransition } from 'react';
import { useKeystrokeLag } from '@shared/ui/perf';
import { filterItems, items, type Item } from './data';
import { ItemList } from './ItemList';

/** ✅ The input updates on every key; the list update is a transition. */
export function TransitionFilter() {
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState<readonly Item[]>(items);
  const [isPending, startTransition] = useTransition();
  const { onKeyDown, outputRef } = useKeystrokeLag(query);

  return (
    <section className="card stack" aria-label="Transition">
      <h2>Transition</h2>
      <label className="field">
        Filter with transition
        <input
          value={query}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            const value = e.target.value;
            setQuery(value);
            startTransition(() => setFiltered(filterItems(value)));
          }}
        />
      </label>
      <p className="small">
        keystroke → screen: <span ref={outputRef}>–</span> {isPending && <strong>Pending</strong>}
      </p>
      <div className={isPending ? 'stale' : undefined}>
        <ItemList list={filtered} />
      </div>
    </section>
  );
}

/** ❌ Same list, updated synchronously with the input: every key waits for 3000 rows. */
export function BlockingFilter() {
  const [query, setQuery] = useState('');
  const { onKeyDown, outputRef } = useKeystrokeLag(query);
  const filtered = filterItems(query);

  return (
    <section className="card stack" aria-label="Blocking filter">
      <h2>No transition</h2>
      <label className="field">
        Filter (blocking)
        <input value={query} onKeyDown={onKeyDown} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p className="small">
        keystroke → screen: <span ref={outputRef}>–</span>
      </p>
      <ItemList list={filtered} />
    </section>
  );
}
