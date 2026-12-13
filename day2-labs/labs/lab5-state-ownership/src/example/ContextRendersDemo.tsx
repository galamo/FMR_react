import { createContext, memo, use, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import type { Currency } from '@shared/types';
import { useRenderCount } from './useRenderCount';

/**
 * Context on purpose. Every consumer re-renders when the provider's `value` changes identity.
 * Build a new object on every provider render and ALL consumers re-render, even memo() ones,
 * even when nothing they read changed.
 */
interface CurrencyValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
}

const CurrencyContext = createContext<CurrencyValue | null>(null);

function useCurrency(): CurrencyValue {
  const value = use(CurrencyContext);
  if (!value) throw new Error('useCurrency must be used inside <CurrencyProvider>');
  return value;
}

function CurrencyProvider({ stable, children }: { stable: boolean; children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('USD');
  const memoized = useMemo(() => ({ currency, setCurrency }), [currency]);
  const value = stable ? memoized : { currency, setCurrency }; // ❌ new object on every render
  // React 19: the context itself is the provider (no `.Provider`).
  return <CurrencyContext value={value}>{children}</CurrencyContext>;
}

const RenderBadge = ({ count }: { count: number }) => <span className="badge" title="renders">renders: {count}</span>;

const PriceTag = memo(function PriceTag({ label, cents }: { label: string; cents: number }) {
  const { currency } = useCurrency();
  const renders = useRenderCount();
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <span>
        {label}: <strong>{formatted}</strong>
      </span>
      <RenderBadge count={renders} />
    </li>
  );
});

const CurrencyPicker = memo(function CurrencyPicker() {
  const { currency, setCurrency } = useCurrency();
  const renders = useRenderCount();
  return (
    <div className="row">
      <label className="field">
        Currency
        <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          <option>USD</option>
          <option>EUR</option>
          <option>ILS</option>
        </select>
      </label>
      <RenderBadge count={renders} />
    </div>
  );
});

const NotAConsumer = memo(function NotAConsumer() {
  const renders = useRenderCount();
  return (
    <p className="small muted row">
      A memo() component that does not read the context <RenderBadge count={renders} />
    </p>
  );
});

export function ContextRendersDemo() {
  const [stable, setStable] = useState(false);
  const [clicks, setClicks] = useState(0);

  return (
    <Card
      title="Context: who re-renders?"
      actions={
        <label className="row small">
          <input type="checkbox" checked={stable} onChange={(e) => setStable(e.target.checked)} />
          Stable value (<code>useMemo</code>)
        </label>
      }
    >
      <div className="stack">
        <p className="small">
          The button below changes state that has <strong>nothing</strong> to do with currency, in the component that renders the provider. Watch
          the render counters with the checkbox off, then on.
        </p>
        <div className="row">
          <Button onClick={() => setClicks((c) => c + 1)}>Unrelated parent update ({clicks})</Button>
        </div>
        <CurrencyProvider key={String(stable)} stable={stable}>
          <CurrencyPicker />
          <ul className="list-plain">
            <PriceTag label="Studio Headphones" cents={14900} />
            <PriceTag label="Portable SSD 1TB" cents={10900} />
            <PriceTag label="Laptop Stand" cents={4500} />
          </ul>
          <NotAConsumer />
        </CurrencyProvider>
      </div>
    </Card>
  );
}
