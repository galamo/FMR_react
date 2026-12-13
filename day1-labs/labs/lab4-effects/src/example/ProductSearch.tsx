import { useRef, useState } from 'react';
import { formatMoney } from '@shared/money';
import type { Product } from '@shared/types';
import { Button } from '@shared/ui/Button';
import { ApiControls } from './ApiControls';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useEventListener } from './hooks/useEventListener';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useProductSearch } from './hooks/useProductSearch';
import { Tooltip } from './Tooltip';

type SortKey = 'relevance' | 'price' | 'rating';

/**
 * Where does each piece of logic belong?
 *   - Filtering + sorting results  → render (derived, no Effect)
 *   - Clearing the input           → event handler
 *   - Debounce timer               → Effect (external: timers)       useDebouncedValue
 *   - Fetching for the query       → Effect (external: network)      useProductSearch
 *   - "/" shortcut, online status  → Effect (external: DOM events)   useEventListener
 *   - Tooltip position             → layout Effect (measure before paint)
 *   - The input DOM node           → ref (not state: changing it must not re-render)
 */
export function ProductSearch() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('relevance');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [cancelStale, setCancelStale] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedQuery = useDebouncedValue(query, 300);
  const { state, retry, shownFor } = useProductSearch(debouncedQuery, { cancelStale });
  const online = useOnlineStatus();

  useEventListener(document, 'keydown', (event) => {
    if (event.key === '/' && document.activeElement !== inputRef.current) {
      event.preventDefault();
      inputRef.current?.focus();
    }
  });

  // Derived during render. No state, no Effect.
  const visible: Product[] =
    state.status === 'success'
      ? state.data
          .filter((p) => !inStockOnly || p.stock > 0)
          .toSorted((a, b) =>
            sortKey === 'price' ? a.price.amountCents - b.price.amountCents : sortKey === 'rating' ? b.rating - a.rating : 0,
          )
      : [];

  return (
    <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', alignItems: 'start' }}>
      <section className="card stack" aria-label="Product search">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>Product search</h2>
          <span className={online ? 'badge badge-success' : 'badge badge-danger'} role="status">
            {online ? '● online' : '● offline'}
          </span>
        </div>

        <div className="row">
          <label className="field" style={{ flex: 1 }}>
            Search <span className="muted small">(press / to focus)</span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="headphones, cable, SKU-1005…"
            />
          </label>
          <Button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            Clear
          </Button>
        </div>

        <div className="row small">
          <label className="row">
            Sort
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value === 'price' ? 'price' : e.target.value === 'rating' ? 'rating' : 'relevance')}>
              <option value="relevance">Relevance</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>
          </label>
          <label className="row">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
            In stock only
          </label>
          <Tooltip label="Stock is synced from the warehouse every 15 minutes. Debounce: 300 ms.">ⓘ About results</Tooltip>
        </div>

        <p className="small muted" aria-live="polite">
          typed: “{query}” · debounced: “{debouncedQuery}” · results shown for: “{state.status === 'success' ? shownFor ?? '' : '…'}”
          {shownFor !== undefined && state.status === 'success' && shownFor !== debouncedQuery.trim() && (
            <strong style={{ color: 'var(--danger)' }}> ← stale!</strong>
          )}
        </p>

        {state.status === 'idle' && <p className="muted">Type to search.</p>}
        {state.status === 'loading' && <p aria-busy="true">Searching…</p>}
        {state.status === 'error' && (
          <div role="alert" className="callout callout-danger row">
            {state.error.message} <Button onClick={retry}>Retry</Button>
          </div>
        )}
        {state.status === 'success' && (
          <ul className="list-plain">
            {visible.length === 0 && <li className="muted">No products.</li>}
            {visible.map((p) => (
              <li key={p.sku} className="row" style={{ justifyContent: 'space-between' }}>
                <span>
                  <strong>{p.name}</strong> <span className="muted small">{p.sku}</span>
                </span>
                <span className="small">
                  {formatMoney(p.price)} · ★ {p.rating} · {p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ApiControls cancelStale={cancelStale} onCancelStaleChange={setCancelStale} />
    </div>
  );
}
