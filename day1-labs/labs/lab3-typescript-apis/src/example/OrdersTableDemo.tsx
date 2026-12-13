import { useRef, useState } from 'react';
import { formatMoney } from '@shared/money';
import type { Order } from '@shared/types';
import { Card } from '@shared/ui/Card';
import { AsyncView } from './AsyncView';
import { Button } from './Button';
import { orderColumns } from './columns';
import { DataTable } from './DataTable';
import { useOrders, type OrdersEndpoint } from './useOrders';

/** API unknown → guard → typed state → typed table */
export function OrdersTableDemo() {
  const [endpoint, setEndpoint] = useState<OrdersEndpoint>('/api/orders');
  const { state, reload } = useOrders(endpoint);
  const [selected, setSelected] = useState<Order | null>(null);
  const reloadRef = useRef<HTMLButtonElement>(null); // React 19: ref passed as a normal prop

  return (
    <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)' }}>
      <Card
        title="Orders"
        actions={
          <>
            <Button
              variant={endpoint === '/api/broken' ? 'danger' : 'ghost'}
              onClick={() => setEndpoint((e) => (e === '/api/orders' ? '/api/broken' : '/api/orders'))}
            >
              Endpoint: {endpoint}
            </Button>
            <Button ref={reloadRef} onClick={reload} loading={state.status === 'loading'}>
              Reload
            </Button>
          </>
        }
      >
        <AsyncView
          state={state}
          isEmpty={(orders) => orders.length === 0}
          renderError={(error) => (
            <div role="alert" className="callout callout-danger stack">
              <strong>{error.name}</strong>
              <span className="small">{error.message}</span>
              <Button variant="ghost" onClick={() => reloadRef.current?.focus()}>
                Focus the reload button
              </Button>
            </div>
          )}
        >
          {(orders) => (
            <DataTable caption={`${orders.length} orders`} rows={orders} columns={orderColumns} getRowKey={(o) => o.id} onRowClick={setSelected} />
          )}
        </AsyncView>
      </Card>

      <Card title="Selected order">
        {selected ? (
          <div className="stack small">
            <strong>
              {selected.id} · {selected.customer}
            </strong>
            <ul>
              {selected.lines.map((line) => (
                <li key={line.sku}>
                  {line.quantity} × {line.name}
                </li>
              ))}
            </ul>
            <span>Total {formatMoney(selected.total)}</span>
          </div>
        ) : (
          <p className="muted">Click a row.</p>
        )}
        <p className="small muted" style={{ marginTop: '1rem' }}>
          Switch the endpoint to <code>/api/broken</code>: it returns valid JSON in the wrong shape. The guard in
          <code> parseOrders.ts</code> turns it into a typed error instead of a crash deep in the table.
        </p>
      </Card>
    </div>
  );
}
