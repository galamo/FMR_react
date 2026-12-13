import { useEffect, useState } from 'react';
import type { Metric } from 'web-vitals';
import { reported } from '../reportWebVitals';

const RATING_CLASS: Record<string, string> = { good: 'badge badge-success', 'needs-improvement': 'badge badge-warning', poor: 'badge badge-danger' };

function format(m: Metric) {
  return m.name === 'CLS' ? m.value.toFixed(3) : `${Math.round(m.value)} ms`;
}

export function Home() {
  const [metrics, setMetrics] = useState<Metric[]>(() => [...reported]);

  useEffect(() => {
    const onVital = (event: Event) => {
      const metric = (event as CustomEvent<Metric>).detail;
      setMetrics((prev) => [...prev, metric]);
    };
    window.addEventListener('web-vital', onVital);
    return () => window.removeEventListener('web-vital', onVital);
  }, []);

  return (
    <section className="card stack" aria-label="Home">
      <h2>Home</h2>
      <div className="row" style={{ gap: '1.5rem' }}>
        <span>
          <strong>LCP</strong> ≤ 2.5 s
        </span>
        <span>
          <strong>INP</strong> ≤ 200 ms
        </span>
        <span>
          <strong>CLS</strong> ≤ 0.1
        </span>
        <span className="muted">(at the 75th percentile of real users)</span>
      </div>
      <p>Open Products, then Users. Interact with the page (click, type) so INP can be reported.</p>
      <h3>Last metrics</h3>
      {metrics.length === 0 && <p className="muted">Nothing reported yet.</p>}
      <ol className="list-plain small" style={{ fontFamily: 'ui-monospace, monospace' }}>
        {metrics.map((m, i) => (
          <li key={i}>
            {m.name} {format(m)} <span className={RATING_CLASS[m.rating]}>{m.rating}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
