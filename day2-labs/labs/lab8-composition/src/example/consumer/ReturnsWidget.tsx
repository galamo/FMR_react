/**
 * Built by "another team". It knows ONLY the public entry of panel-kit:
 *   import { Panel, SearchField, type SearchFieldHandle } from '../panel-kit';
 * A deep import such as '../panel-kit/SearchField' is an ESLint error (try it: npm run lint:lab8).
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { formatMoney } from '@shared/money';
import { Panel, SearchField, type SearchFieldHandle } from '../panel-kit';
import { useAcmeOrders } from '../useAcmeOrders';

export function ReturnsWidget() {
  const { orders, error } = useAcmeOrders();
  const [query, setQuery] = useState('');
  const searchRef = useRef<SearchFieldHandle>(null);

  // Keyboard shortcut "/" → focus the search (only through the handle: we never touch the <input>).
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const eligible = (orders ?? []).filter((o) => o.status === 'shipped' || o.status === 'cancelled');
  const q = query.trim().toLowerCase();
  const shown = q ? eligible.filter((o) => `${o.id} ${o.customer}`.toLowerCase().includes(q)) : eligible;

  return (
    <Panel collapsible defaultOpen>
      <Panel.Header extra={<span className="badge">{shown.length}</span>}>Returns desk</Panel.Header>
      <Panel.Body>
        <div className="stack">
          <SearchField ref={searchRef} label="Search returns" placeholder="Press / to search" onSearch={setQuery} />
          {error && <p role="alert">{error}</p>}
          {!orders && !error && <p className="muted">Loading…</p>}
          <ul className="list-plain" aria-label="Return candidates">
            {shown.map((o) => (
              <li key={o.id}>
                {o.id} · {o.customer} · <span className="badge">{o.status}</span> · {formatMoney(o.total)}
              </li>
            ))}
          </ul>
        </div>
      </Panel.Body>
      <Panel.Actions>
        <Button onClick={() => searchRef.current?.clear()}>Clear search</Button>
      </Panel.Actions>
    </Panel>
  );
}
