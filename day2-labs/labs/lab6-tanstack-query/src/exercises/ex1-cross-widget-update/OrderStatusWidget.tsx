/**
 * Exercise 1: one widget updates another.
 *
 * Bug report: "I mark an order as shipped and the Counts widget doesn't change until I reload.
 *              Sometimes my change also disappears."
 *
 * 1. Fill in orderQueries.ts and read the list with useQuery(orderQueries.list(tenantId)) here AND in
 *    OrderCountsWidget.tsx (same key → same cache entry).
 * 2. Delete the useState copy and the Effect: render straight from the query.
 * 3. Write useUpdateOrderStatus (optimistic update + rollback + invalidate) and use it here.
 *    Show "Could not update <id>" in role="alert" when it fails.
 * Done when: npm run test:lab6 -- ex1  passes.
 */
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '@shared/api';
import { ORDER_STATUSES, type TenantId } from '@shared/contracts/day2';
import type { Order, OrderStatus } from '@shared/types';

export function OrderStatusWidget({ tenantId }: { tenantId: TenantId }) {
  const query = useQuery({ queryKey: ['orders-for-status'], queryFn: () => api.listOrders({ tenantId }) });
  const [rows, setRows] = useState<Order[]>([]); // ❌ a second copy of server data

  useEffect(() => {
    if (query.data) setRows(query.data); // ❌ syncing the copy; overwrites local edits on every refetch
  }, [query.data]);

  async function changeStatus(orderId: string, status: OrderStatus) {
    setRows((current) => current.map((o) => (o.id === orderId ? { ...o, status } : o))); // edits the copy only
    await api.updateOrderStatus(tenantId, orderId, status); // ❌ no error handling, cache never told
  }

  if (query.isPending) return <p className="muted">Loading orders…</p>;

  return (
    <section aria-label="Order status" className="stack">
      <strong>Order status</strong>
      <ul className="list-plain">
        {rows.map((o) => (
          <li key={o.id} className="row" style={{ justifyContent: 'space-between' }}>
            <span>
              {o.id} · {o.customer}
            </span>
            <select aria-label={`Status for ${o.id}`} value={o.status} onChange={(e) => changeStatus(o.id, e.target.value as OrderStatus)}>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </section>
  );
}
