/**
 * Exercise 1: repair the widget.
 *
 * Three bug reports from support:
 *   A. "I typed 'ada' fast and got results for 'a' (dozens of orders)."
 *   B. "After opening and closing the lookup a few times, the page gets slow."
 *      (open the demo: watch the window-listener counter grow)
 *   C. "The 'open for N s' timer is stuck at 1."
 *
 * Fix all three. Keep the features (search, '/' shortcut, width display, timer).
 * Done when: npm run test:lab4 -- ex1  passes.
 */
import { useEffect, useRef, useState } from 'react';
import { api } from '@shared/api';
import { formatMoney } from '@shared/money';
import type { Order } from '@shared/types';

export function OrderLookup() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [width, setWidth] = useState(window.innerWidth);
  const [secondsOpen, setSecondsOpen] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // A. Search
  useEffect(() => {
    if (!query) return;
    setIsLoading(true);
    api.searchOrders(query).then((orders) => {
      setResults(orders);
      setIsLoading(false);
    });
  }, [query]);

  // B. Window listeners
  useEffect(() => {
    window.addEventListener('resize', () => setWidth(window.innerWidth));
    window.addEventListener('keydown', (event) => {
      if (event.key === '/') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    });
  }, []);

  // C. Timer
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsOpen(secondsOpen + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="card stack" aria-label="Order lookup">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Order lookup</h2>
        <span className="small muted">
          Open for {secondsOpen}s · window {width}px
        </span>
      </div>
      <label className="field">
        Customer or order id <span className="muted small">(press / to focus)</span>
        <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {isLoading && <p aria-busy="true">Searching…</p>}
      <ul className="list-plain" aria-label="Results">
        {query &&
          results.map((order) => (
            <li key={order.id} className="row" style={{ justifyContent: 'space-between' }}>
              <span>
                {order.id} · {order.customer}
              </span>
              <span className="small">{formatMoney(order.total)}</span>
            </li>
          ))}
      </ul>
    </section>
  );
}
