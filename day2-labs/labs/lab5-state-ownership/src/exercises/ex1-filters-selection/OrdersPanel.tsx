/**
 * Exercise 1: filters and selection ownership.
 *
 * Bug reports:
 *  - "I sent a colleague a link to the paid orders. They saw ALL orders."
 *  - "The Back button doesn't undo my filter."
 *  - "I selected an order, filtered it away, pressed Bulk cancel… and it was cancelled anyway!"
 *  - "Select all, then Cancel: it cancelled orders I couldn't even see."
 *
 * 1. Fill OWNERSHIP.md: for each value, its kind of state and its single owner.
 * 2. Move status + query to the URL with `useUrlState` (../../example/useUrlState). Delete the sync Effect.
 * 3. Replace the four selection useStates with useReducer + selectionReducer.ts (toggle, selectAll, clear, prune).
 *    Prune in the filter's EVENT HANDLER, not in an Effect.
 * 4. Make StatusSelect controlled (value + onChange).
 * Done when: npm run test:lab5 -- ex1  passes.
 */
import { useEffect, useState } from 'react';
import { Button } from '@shared/ui/Button';
import type { Order } from '@shared/types';
import { filterOrders, STATUS_FILTERS, type StatusFilter } from '../../example/orderFilters';
import { OrderTable } from '../../example/OrderTable';

interface OrdersPanelProps {
  orders: readonly Order[];
  onBulkCancel: (ids: string[]) => void;
}

export function OrdersPanel({ orders, onBulkCancel }: OrdersPanelProps) {
  // ❌ Filters: parent copy here + child copy in StatusSelect + an Effect to sync them.
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  // ❌ Selection: four values that must change together, updated separately.
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedCount, setSelectedCount] = useState(0);
  const [allSelected, setAllSelected] = useState(false);
  const [, setLastToggled] = useState<string | null>(null);

  const visible = filterOrders(orders, status, query);

  function toggle(id: string) {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    setSelectedCount((n) => (selectedIds.includes(id) ? n - 1 : n + 1));
    setLastToggled(id);
  }

  function toggleAll() {
    if (allSelected) {
      setSelectedIds([]);
      setSelectedCount(0);
      setAllSelected(false);
    } else {
      setSelectedIds(orders.map((o) => o.id)); // ❌ every order, not the visible ones
      setSelectedCount(visible.length);
      setAllSelected(true);
    }
  }

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="row" style={{ gap: '1rem', alignItems: 'end' }}>
        <StatusSelect initialStatus={status} onChange={setStatus} />
        <label className="field">
          Search customer or order id
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Button variant="danger" disabled={selectedCount === 0} onClick={() => onBulkCancel(selectedIds)}>
          Cancel {selectedCount} selected
        </Button>
      </div>
      <OrderTable rows={visible} selection={new Set(selectedIds)} onToggle={toggle} onToggleAll={toggleAll} />
    </div>
  );
}

function StatusSelect({ initialStatus, onChange }: { initialStatus: StatusFilter; onChange: (status: StatusFilter) => void }) {
  const [value, setValue] = useState(initialStatus); // ❌ a second copy of the filter

  useEffect(() => {
    onChange(value); // ❌ syncing two copies: one extra render, and they can disagree
  }, [value, onChange]);

  return (
    <label className="field">
      Status
      <select value={value} onChange={(e) => setValue(e.target.value as StatusFilter)}>
        {STATUS_FILTERS.map((s) => (
          <option key={s} value={s}>
            {s === 'all' ? 'All statuses' : s}
          </option>
        ))}
      </select>
    </label>
  );
}
