/**
 * Exercise 2: extract reusable behaviour (stretch-safe).
 *
 * This dashboard WORKS: cancellation, cleanup and functional updates are all
 * correct. But every concern is an inline Effect, and two Effects only
 * calculate values from other state.
 *
 * Goal:
 *   1. Implement the three hooks in ./hooks (their contracts are already typed):
 *        useLatestRequest, useEventListener, useInterval
 *   2. Use them here.
 *   3. Delete the two Effects that only derive state; calculate during render.
 *   → This file ends with NO `useEffect` at all.
 * Done when: npm run test:lab4 -- ex2  passes.
 */
import { useEffect, useState } from 'react';
import { api, isAbortError } from '@shared/api';
import { formatMoney, sumMoney } from '@shared/money';
import type { Money, Order, OrderStatus } from '@shared/types';

const STATUSES: readonly (OrderStatus | 'all')[] = ['all', 'pending', 'paid', 'shipped', 'cancelled'];

function isStatusFilter(value: string): value is OrderStatus | 'all' {
  return STATUSES.some((s) => s === value);
}

export function OrderDashboard() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [result, setResult] = useState<{ query: string; orders: Order[] } | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [visibleOrders, setVisibleOrders] = useState<Order[]>([]);
  const [revenue, setRevenue] = useState<Money>({ amountCents: 0, currency: 'USD' });
  const [isCompact, setIsCompact] = useState(window.innerWidth < 640);
  const [secondsSinceLoad, setSecondsSinceLoad] = useState(0);

  // Request: latest one wins
  useEffect(() => {
    const controller = new AbortController();
    api.searchOrders(query, controller.signal).then(
      (orders) => {
        setResult({ query, orders });
        setError(null);
      },
      (err: unknown) => {
        if (!isAbortError(err)) setError(err instanceof Error ? err : new Error(String(err)));
      },
    );
    return () => controller.abort();
  }, [query]);

  // Derived state #1
  useEffect(() => {
    const orders = result?.orders ?? [];
    setVisibleOrders(statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter));
  }, [result, statusFilter]);

  // Derived state #2
  useEffect(() => {
    setRevenue(sumMoney(visibleOrders.filter((o) => o.status !== 'cancelled').map((o) => o.total)));
  }, [visibleOrders]);

  // Window listener
  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Timer
  useEffect(() => {
    const id = setInterval(() => setSecondsSinceLoad((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const isLoading = result?.query !== query && !error;

  return (
    <section className="card stack" aria-label="Order dashboard">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Orders</h2>
        <span className="small muted">
          updated {secondsSinceLoad}s ago · {isCompact ? 'compact' : 'wide'} layout
        </span>
      </div>
      <div className="row">
        <label className="field" style={{ flex: 1 }}>
          Search
          <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="field">
          Status
          <select
            value={statusFilter}
            onChange={(e) => {
              if (isStatusFilter(e.target.value)) setStatusFilter(e.target.value);
            }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="callout callout-danger">
          {error.message}
        </p>
      )}
      {isLoading && <p aria-busy="true">Loading…</p>}
      <p>
        Revenue (excl. cancelled): <strong data-testid="revenue">{formatMoney(revenue)}</strong> ·{' '}
        <span data-testid="count">{visibleOrders.length}</span> orders
      </p>
      <ul className="list-plain" aria-label="Orders">
        {visibleOrders.map((o) => (
          <li key={o.id} className="row" style={{ justifyContent: 'space-between' }}>
            <span>
              {o.id} · {o.customer} · <span className="badge">{o.status}</span>
            </span>
            {!isCompact && <span className="small">{formatMoney(o.total)}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
