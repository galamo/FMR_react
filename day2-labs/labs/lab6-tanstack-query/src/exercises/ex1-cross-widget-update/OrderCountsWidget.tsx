/** TODO 1: read the SAME query as OrderStatusWidget (orderQueries.list) and derive the counts. */
import { useQuery } from '@tanstack/react-query';
import { api } from '@shared/api';
import { ORDER_STATUSES, type TenantId } from '@shared/contracts/day2';

export function OrderCountsWidget({ tenantId }: { tenantId: TenantId }) {
  // ❌ its own key: a separate cache entry that nobody ever updates
  const query = useQuery({ queryKey: ['order-counts'], queryFn: () => api.listOrders({ tenantId }) });

  return (
    <section aria-label="Order counts" className="stack">
      <strong>Orders by status</strong>
      <dl className="row" style={{ gap: '1.5rem', margin: 0 }}>
        {ORDER_STATUSES.map((status) => (
          <div key={status}>
            <dt className="muted small">{status}</dt>
            <dd data-testid={`count-${status}`} className="big-number" style={{ margin: 0 }}>
              {query.data ? query.data.filter((o) => o.status === status).length : '…'}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
