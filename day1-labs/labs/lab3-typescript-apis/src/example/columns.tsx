import { formatMoney } from '@shared/money';
import type { Order, OrderStatus } from '@shared/types';
import type { Column } from './DataTable';

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'badge badge-warning',
  paid: 'badge badge-success',
  shipped: 'badge',
  cancelled: 'badge badge-danger',
};

/**
 * `satisfies` checks the array against Column<Order>[] WITHOUT widening it:
 *  - every `render` gets the exact field type (status → OrderStatus, total → Money),
 *  - a typo like `key: 'totl'` is an error,
 *  - and the literal keys are kept, so OrderColumnKey below is a precise union.
 * With a type annotation (`: Column<Order>[]`) we would lose the literals.
 */
export const orderColumns = [
  { key: 'id', header: 'Order', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (status) => <span className={STATUS_BADGE[status]}>{status}</span>,
  },
  {
    key: 'lines',
    header: 'Items',
    align: 'end',
    render: (lines) => lines.reduce((n, l) => n + l.quantity, 0),
  },
  { key: 'createdAt', header: 'Date', sortable: true },
  {
    key: 'total',
    header: 'Total',
    align: 'end',
    render: (total) => formatMoney(total),
  },
] satisfies readonly Column<Order>[];

/** 'id' | 'customer' | 'status' | 'lines' | 'createdAt' | 'total' */
export type OrderColumnKey = (typeof orderColumns)[number]['key'];
