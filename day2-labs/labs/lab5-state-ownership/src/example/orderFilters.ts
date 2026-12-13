import type { Order, OrderStatus } from '@shared/types';

export type StatusFilter = OrderStatus | 'all';
export const STATUS_FILTERS: readonly StatusFilter[] = ['all', 'pending', 'paid', 'shipped', 'cancelled'];

export function isStatusFilter(value: string): value is StatusFilter {
  return (STATUS_FILTERS as readonly string[]).includes(value);
}

/** Derived data: a pure function of server data + navigation state. Called during render. */
export function filterOrders(orders: readonly Order[], status: StatusFilter, query: string): Order[] {
  const q = query.trim().toLowerCase();
  return orders.filter(
    (o) => (status === 'all' || o.status === status) && (q === '' || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q)),
  );
}
