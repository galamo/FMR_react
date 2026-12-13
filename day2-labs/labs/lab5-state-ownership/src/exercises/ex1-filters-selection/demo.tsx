import { api } from '@shared/api';
import { Card } from '@shared/ui/Card';
import { useTenantOrders } from '../../example/useTenantOrders';
import { OrdersPanel } from './OrdersPanel';

export default function Ex1Demo() {
  const { state, reload } = useTenantOrders('acme');
  return (
    <Card title="Ex 1 · Filters and selection ownership">
      {state.status === 'loading' && <p className="muted">Loading orders…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && (
        <OrdersPanel
          orders={state.orders}
          onBulkCancel={async (ids) => {
            await Promise.all(ids.map((id) => api.updateOrderStatus('acme', id, 'cancelled')));
            reload();
          }}
        />
      )}
      <p className="small muted">
        Try: select ORD-2043 (pending), filter to “paid”, then press Cancel. Open the Network tab to see which orders were cancelled.
        <button type="button" className="btn btn-ghost" onClick={() => api.resetData().then(reload)}>
          Reset data
        </button>
      </p>
    </Card>
  );
}
