import type { ReactNode } from 'react';
import { formatMoney } from '@shared/money';
import type { SalesSummary, TopProduct } from '../data/salesApi';

const usd = (cents: number) => formatMoney({ amountCents: cents, currency: 'USD' });

export function SummaryView({ summary, footer }: { summary: SalesSummary; footer?: ReactNode }) {
  return (
    <section className="card stack" aria-label="Sales summary">
      <h2>Sales · {summary.region}</h2>
      <div className="row" style={{ gap: '2rem' }}>
        <div>
          <div className="muted small">Revenue</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{usd(summary.revenueCents)}</div>
        </div>
        <div>
          <div className="muted small">Orders</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{summary.orders}</div>
        </div>
        <div>
          <div className="muted small">Avg order</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{usd(summary.avgOrderCents)}</div>
        </div>
      </div>
      {footer}
    </section>
  );
}

export function TopProductsView({ items, footer }: { items: readonly TopProduct[]; footer?: ReactNode }) {
  return (
    <section className="card stack" aria-label="Top products">
      <h2>Top products</h2>
      <table>
        <tbody>
          {items.map((p) => (
            <tr key={p.name}>
              <td>{p.name}</td>
              <td className="num">{p.units} units</td>
            </tr>
          ))}
        </tbody>
      </table>
      {footer}
    </section>
  );
}

export function CardSkeleton({ label }: { label: string }) {
  return (
    <section className="card stack" aria-busy="true" aria-label={`Loading ${label}`}>
      <h2>
        <span className="spinner" /> {label}
      </h2>
      <div className="skeleton" style={{ height: 22, width: '70%' }} />
      <div className="skeleton" style={{ height: 60 }} />
    </section>
  );
}
