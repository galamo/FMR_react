import { useEffect, useMemo, useState } from 'react';
import { debounce } from './debounce'; // lodash 
import { filterItems } from './data';
import { ItemList } from './ItemList';
const MS_DEBOUNCE = 300;
/** ✅ One debounced function for the component's lifetime (useMemo), cancelled on unmount. */
export function DebouncedFilter() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [emits, setEmits] = useState(0);

  const emit = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedQuery(value);
        setEmits((n) => n + 1);
      }, MS_DEBOUNCE),
    [],
  );
  useEffect(() => emit.cancel, [emit]);

  const list = useMemo(() => filterItems(debouncedQuery), [debouncedQuery]);

  return (
    <section className="card stack" aria-label="Debounce">
      <h2>Debounce</h2>
      <label className="field">
        Filter with debounce
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            emit(e.target.value);
          }}
        />
      </label>
      <p className="small">
        List updates: <span className="count">{emits}</span> · showing <code>{debouncedQuery || '(all)'}</code>
      </p>
      <ItemList list={list} />
    </section>
  );
}

/**
 * ❌ The debounced function is created in the component body. Every render makes a NEW one with
 * its own timer, so earlier timers are never cleared: the list still updates once per key.
 */
export function BrokenDebouncedFilter() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [emits, setEmits] = useState(0);

  const emit = debounce((value: string) => {
    setDebouncedQuery(value);
    setEmits((n) => n + 1);
  }, 300);

  const list = filterItems(debouncedQuery);

  return (
    <section className="card stack" aria-label="Debounce without useMemo">
      <h2>Debounce re-created every render</h2>
      <label className="field">
        Filter with debounce
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            emit(e.target.value);
          }}
        />
      </label>
      <p className="small">
        List updates: <span className="count">{emits}</span> · showing <code>{debouncedQuery || '(all)'}</code>
      </p>
      <ItemList list={list} />
      <p className="demo-note">Type “0012” quickly: 4 list updates, not 1. The pause did not merge anything.</p>
    </section>
  );
}
