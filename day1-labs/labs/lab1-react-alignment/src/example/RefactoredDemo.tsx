import { useState } from 'react';
import { formatMoney } from '@shared/money';
import { OrderSummary, type PlacedOrder } from './refactored/features/orders';
import { createSampleLines, deepFreeze } from './sampleOrder';

// Frozen: if any component tried to mutate these props, it would throw.
const lines = deepFreeze(createSampleLines());

export function RefactoredDemo() {
  const [placed, setPlaced] = useState<PlacedOrder[]>([]);

  return (
    <div className="grid-2">
      <div className="stack">
        <div className="callout callout-success">
          <strong>Refactored.</strong> Same features. Props are frozen, the total is derived, every control has a label and
          works with the keyboard (try Tab, Space, arrow keys).
        </div>
        <OrderSummary initialLines={lines} onPlaceOrder={(order) => setPlaced((p) => [order, ...p])}>
          <p className="muted small">Shipping to: Tel Aviv · this paragraph is passed in as <code>children</code>.</p>
        </OrderSummary>
      </div>
      <div className="card">
        <h2>Parent&apos;s data (frozen)</h2>
        <pre className="small">{JSON.stringify(lines.map((l) => ({ name: l.name, qty: l.quantity, cents: l.unitPrice.amountCents })), null, 2)}</pre>
        <h3>Placed orders</h3>
        <ul className="small">
          {placed.map((order) => (
            <li key={order.id}>
              {order.id}: {formatMoney(order.pricing.total)} ({order.shipping}
              {order.coupon ? `, ${order.coupon.code}` : ''})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
