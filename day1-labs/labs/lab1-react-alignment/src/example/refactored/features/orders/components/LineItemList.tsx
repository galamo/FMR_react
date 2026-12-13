import { formatMoney, multiplyMoney } from '@shared/money';
import type { OrderLine } from '../types';

interface LineItemListProps {
  lines: readonly OrderLine[];
  /** Event up: the list never changes quantities itself. */
  onQuantityChange: (sku: string, quantity: number) => void;
}

export function LineItemList({ lines, onQuantityChange }: LineItemListProps) {
  return (
    <table>
      <caption>Items</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Quantity</th>
          <th scope="col" className="num">
            Line total
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          // Stable identity: the SKU, not the array index.
          <tr key={line.sku}>
            <th scope="row">{line.name}</th>
            <td>
              <input
                type="number"
                min={1}
                max={99}
                value={line.quantity}
                aria-label={`Quantity of ${line.name}`}
                onChange={(e) => onQuantityChange(line.sku, Math.max(1, Number(e.target.value) || 1))}
                style={{ width: '5rem' }}
              />
            </td>
            <td className="num">{formatMoney(multiplyMoney(line.unitPrice, line.quantity))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
