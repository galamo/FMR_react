import { formatMoney, sumMoney } from '@shared/money';
import type { Order } from '@shared/types';
import type { Selection } from './selectionReducer';

interface OrderTableProps {
  rows: readonly Order[];
  selection: Selection;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
}

/** Presentational: everything shown here is derived from props during render. */
export function OrderTable({ rows, selection, onToggle, onToggleAll }: OrderTableProps) {
  const selectedVisible = rows.filter((o) => selection.has(o.id));
  const allSelected = rows.length > 0 && selectedVisible.length === rows.length;
  const total = sumMoney(rows.map((o) => o.total));

  return (
    <table>
      <caption className="small muted" style={{ textAlign: 'left', captionSide: 'bottom', paddingTop: '0.5rem' }}>
        {rows.length} orders shown · total {formatMoney(total)} · {selectedVisible.length} selected
      </caption>
      <thead>
        <tr>
          <th scope="col">
            <input type="checkbox" aria-label="Select all visible orders" checked={allSelected} onChange={onToggleAll} disabled={rows.length === 0} />
          </th>
          <th scope="col">Order</th>
          <th scope="col">Customer</th>
          <th scope="col">Status</th>
          <th scope="col" className="num">
            Total
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((o) => (
          <tr key={o.id}>
            <td>
              <input type="checkbox" aria-label={`Select ${o.id}`} checked={selection.has(o.id)} onChange={() => onToggle(o.id)} />
            </td>
            <td>{o.id}</td>
            <td>{o.customer}</td>
            <td>
              <span className={`badge ${o.status === 'cancelled' ? 'badge-danger' : o.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                {o.status}
              </span>
            </td>
            <td className="num">{formatMoney(o.total)}</td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={5} className="muted">
              No orders match these filters.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
