import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';

export interface Column {
  key: 'id' | 'customer';
  label: string;
}

export interface OrdersTableProps {
  columns: readonly Column[];
  filter: { status: string };
  onSelect: (id: string) => void;
}

const ORDERS = [
  { id: 'ORD-1', customer: 'Dana', status: 'paid' },
  { id: 'ORD-2', customer: 'Chen', status: 'pending' },
  { id: 'ORD-3', customer: 'Omer', status: 'paid' },
];

/** Slow, and memo. Do not change this file. */
export const OrdersTable = memo(function OrdersTable({ columns, filter, onSelect }: OrdersTableProps) {
  busyWait(40);
  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key}>{column.label}</th>
          ))}
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {ORDERS.filter((order) => order.status === filter.status).map((order) => (
          <tr key={order.id}>
            {columns.map((column) => (
              <td key={column.key}>{order[column.key]}</td>
            ))}
            <td>
              <button type="button" className="btn" onClick={() => onSelect(order.id)}>
                Open {order.id}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
