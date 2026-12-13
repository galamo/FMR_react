import { useReducer, useState } from 'react';
import { api } from '@shared/api';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { FilterBar } from './FilterBar';
import { filterOrders, isStatusFilter, type StatusFilter } from './orderFilters';
import { OrderTable } from './OrderTable';
import { emptySelection, selectionReducer } from './selectionReducer';
import { useTenantOrders } from './useTenantOrders';
import { useUrlState } from './useUrlState';

/**
 * The Orders Desk: one owner per piece of state.
 *
 *   orders          server state      → useTenantOrders (one fetch, one owner)
 *   status, q       navigation state  → the URL (useUrlState): shareable, survives reload, Back works
 *   selection       local UI state    → useReducer here (related transitions in one place)
 *   visible rows,   derived           → computed during render, never stored
 *   totals
 *   isCancelling    local UI state    → useState, colocated with the button that needs it
 */
export function OrdersDesk() {
  const { state, reload } = useTenantOrders('acme');
  const [statusParam, setStatusParam] = useUrlState('status', 'all');
  const [query, setQuery] = useUrlState('q');
  const [selection, dispatch] = useReducer(selectionReducer, emptySelection);
  const [isCancelling, setIsCancelling] = useState(false);

  const status: StatusFilter = isStatusFilter(statusParam) ? statusParam : 'all';
  const orders = state.status === 'success' ? state.orders : [];
  const visible = filterOrders(orders, status, query); // derived
  const selectedVisibleIds = visible.filter((o) => selection.has(o.id)).map((o) => o.id);

  // Filters change in event handlers, so the related selection update happens HERE, in the same
  // event: no Effect that "watches" the filter and fixes the selection one render later.
  function changeStatus(next: StatusFilter) {
    setStatusParam(next);
    dispatch({ type: 'prune', visibleIds: filterOrders(orders, next, query).map((o) => o.id) });
  }
  function changeQuery(next: string) {
    setQuery(next, { replace: true });
    dispatch({ type: 'prune', visibleIds: filterOrders(orders, status, next).map((o) => o.id) });
  }

  async function cancelSelected() {
    setIsCancelling(true);
    try {
      await Promise.all(selectedVisibleIds.map((id) => api.updateOrderStatus('acme', id, 'cancelled')));
      dispatch({ type: 'clear' });
      reload();
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <Card
      title="Orders desk · Acme"
      actions={
        <>
          <Button variant="danger" disabled={selectedVisibleIds.length === 0 || isCancelling} onClick={cancelSelected}>
            {isCancelling ? 'Cancelling…' : `Cancel ${selectedVisibleIds.length} selected`}
          </Button>
          <Button
            onClick={async () => {
              await api.resetData();
              dispatch({ type: 'clear' });
              reload();
            }}
          >
            Reset data
          </Button>
        </>
      }
    >
      <div className="stack" style={{ gap: '1rem' }}>
        <FilterBar status={status} onStatusChange={changeStatus} defaultQuery={query} onQueryChange={changeQuery} />
        {state.status === 'loading' && <p className="muted"><span className="spinner" /> Loading orders…</p>}
        {state.status === 'error' && (
          <p role="alert" className="callout callout-danger">
            {state.message} <Button onClick={reload}>Retry</Button>
          </p>
        )}
        {state.status === 'success' && (
          <OrderTable
            rows={visible}
            selection={selection}
            onToggle={(id) => dispatch({ type: 'toggle', id })}
            onToggleAll={() =>
              selectedVisibleIds.length === visible.length
                ? dispatch({ type: 'clear' })
                : dispatch({ type: 'selectAll', ids: visible.map((o) => o.id) })
            }
          />
        )}
        <p className="small muted">
          URL now: <code>{`?${new URLSearchParams(window.location.search).toString()}`}</code>. Change the status, then press the browser&apos;s
          Back button.
        </p>
      </div>
    </Card>
  );
}
