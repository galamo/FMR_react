import type { ReactNode } from 'react';
import { formatMoney } from '@shared/money';
import type { OrderPricing } from '../types';

interface TotalPanelProps {
  pricing: OrderPricing;
  /** Slot: the parent decides which action goes under the total. */
  action: ReactNode;
}

/** Pure presentational component: props in, JSX out. No state, no effects. */
export function TotalPanel({ pricing, action }: TotalPanelProps) {
  return (
    <section aria-label="Order total" className="stack">
      <dl className="stack small" style={{ margin: 0 }}>
        <Row label="Subtotal" value={formatMoney(pricing.subtotal)} />
        {pricing.discount.amountCents > 0 && <Row label="Discount" value={`− ${formatMoney(pricing.discount)}`} />}
        <Row label="Shipping" value={formatMoney(pricing.shipping)} />
      </dl>
      <p style={{ fontSize: '1.2rem', margin: 0 }}>
        Total: <strong>{formatMoney(pricing.total)}</strong>
      </p>
      {action}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <dt>{label}</dt>
      <dd style={{ margin: 0 }}>{value}</dd>
    </div>
  );
}
