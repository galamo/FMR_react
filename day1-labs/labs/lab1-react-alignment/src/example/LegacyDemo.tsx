import { useState } from 'react';
import { formatMoney } from '@shared/money';
import { OrderSummaryWidget } from './legacy/OrderSummaryWidget';
import { createSampleLines } from './sampleOrder';

/** Parent that owns the order lines and shows what the widget did to them. */
export function LegacyDemo() {
  const [lines] = useState(createSampleLines);
  const [placed, setPlaced] = useState<string[]>([]);

  return (
    <div className="grid-2">
      <div className="stack">
        <div className="callout callout-danger">
          <strong>Legacy widget.</strong> Try this: type <code>SAVE10</code>, click Apply twice. Change the
          shipping. Watch the order id change on every render, and the parent&apos;s data (right) change without
          the parent ever calling <code>setState</code>.
        </div>
        <OrderSummaryWidget
          items={lines}
          allowCoupons
          onPlaceOrder={(id, total) => setPlaced((p) => [...p, `${id}: ${formatMoney({ amountCents: total, currency: 'USD' })}`])}
        />
      </div>
      <div className="card">
        <h2>Parent&apos;s data (should never change)</h2>
        <p className="muted small">
          This panel only re-reads the array when the parent re-renders. Click &quot;Place order&quot; to re-render the
          parent and see the mutated prices.
        </p>
        <pre className="small">{JSON.stringify(lines.map((l) => ({ name: l.name, qty: l.quantity, cents: l.unitPrice.amountCents })), null, 2)}</pre>
        <h3>Placed orders</h3>
        <ul className="small">
          {placed.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
