import { useState, useSyncExternalStore } from 'react';
import { formatMoney } from '@shared/money';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import {
  CATEGORIES,
  describeFilters,
  forceNextDelays,
  requestLog,
  sameFilters,
  type CategoryFilter,
  type ProductReport,
  type ReportFilters,
  type RequestLogEntry,
} from '../api/reportApi';
import { BarChart } from './BarChart';

interface ReportsDashboardProps {
  variant: 'buggy' | 'fixed';
  applied: ReportFilters;
  onApply: (filters: ReportFilters) => void;
  report: ProductReport | null;
}

const usd = (cents: number) => formatMoney({ amountCents: cents, currency: 'USD' });

/** Presentational dashboard. The only difference between the two pages is the hook that feeds `report`. */
export function ReportsDashboard({ variant, applied, onApply, report }: ReportsDashboardProps) {
  const log = useSyncExternalStore(requestLog.subscribe, requestLog.getSnapshot);
  const [draft, setDraft] = useState<ReportFilters>(applied);

  const latest = log.at(-1);
  const matches = report != null && sameFilters(report.filters, applied);
  const waiting = latest != null && latest.resolvedAt == null;
  const status: 'loading' | 'ok' | 'mismatch' = !report || (!matches && waiting) ? 'loading' : matches ? 'ok' : 'mismatch';

  const runRaceDemo = () => {
    // A is slow, B is fast: A was sent first but answers last.
    const a: ReportFilters = { category: 'audio', minPrice: 0, maxPrice: 500 };
    const b: ReportFilters = { category: 'cables', minPrice: 0, maxPrice: 100 };
    forceNextDelays(4800, 2100);
    setDraft(a);
    onApply(a);
    setTimeout(() => {
      setDraft(b);
      onApply(b);
    }, 500);
  };

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <Card
        title="Filters"
        actions={
          <Button onClick={runRaceDemo} title="Apply 'audio' (slow, 4.8 s), then 'cables ≤ $100' (fast, 2.1 s)">
            ⚡ Demo the race
          </Button>
        }
      >
        <form
          className="row"
          style={{ alignItems: 'end' }}
          onSubmit={(e) => {
            e.preventDefault();
            onApply({ ...draft });
          }}
        >
          <label className="field">
            Type
            <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as CategoryFilter })}>
              <option value="all">All types</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Min price ($)
            <input type="number" min={0} step={5} value={draft.minPrice} onChange={(e) => setDraft({ ...draft, minPrice: Number(e.target.value) })} style={{ width: '7rem' }} />
          </label>
          <label className="field">
            Max price ($)
            <input type="number" min={0} step={5} value={draft.maxPrice} onChange={(e) => setDraft({ ...draft, maxPrice: Number(e.target.value) })} style={{ width: '7rem' }} />
          </label>
          <Button type="submit" variant="primary">
            Apply
          </Button>
          <span className="muted small">Every response takes a random 2–5 s.</span>
        </form>
      </Card>

      <StatusBanner status={status} applied={applied} report={report} />

      <div className={status === 'loading' ? 'stale' : undefined} style={{ display: 'grid', gap: '1rem' }}>
        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
          <Kpi label="Products" value={report ? String(report.totals.count) : '–'} />
          <Kpi label="Average price" value={report ? usd(report.totals.avgPriceCents) : '–'} />
          <Kpi label="Units in stock" value={report ? String(report.totals.totalStock) : '–'} />
          <Kpi label="Inventory value" value={report ? usd(report.totals.inventoryValueCents) : '–'} />
        </div>

        <div className="grid-2">
          <Card title="Products per type">
            <BarChart rows={(report?.byCategory ?? []).map((r) => ({ label: r.category, value: r.count }))} format={String} />
          </Card>
          <Card title="Inventory value per type">
            <BarChart rows={(report?.byCategory ?? []).map((r) => ({ label: r.category, value: r.inventoryValueCents }))} format={usd} />
          </Card>
          <Card title="Price distribution">
            <BarChart rows={(report?.priceBuckets ?? []).map((b) => ({ label: b.label, value: b.count }))} format={String} />
          </Card>
          <Card title="Report by type">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th className="num">Count</th>
                  <th className="num">Avg price</th>
                  <th className="num">Stock</th>
                </tr>
              </thead>
              <tbody>
                {(report?.byCategory ?? []).map((r) => (
                  <tr key={r.category}>
                    <td>{r.category}</td>
                    <td className="num">{r.count}</td>
                    <td className="num">{usd(r.avgPriceCents)}</td>
                    <td className="num">{r.totalStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <Card title={`Products (${report?.products.length ?? 0})`}>
          <div style={{ maxHeight: 260, overflow: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th className="num">Price</th>
                  <th className="num">Stock</th>
                </tr>
              </thead>
              <tbody>
                {(report?.products ?? []).map((p) => {
                  const dollars = p.price.amountCents / 100;
                  const wrong =
                    (applied.category !== 'all' && p.category !== applied.category) || dollars < applied.minPrice || dollars > applied.maxPrice;
                  return (
                    <tr key={p.sku} style={wrong ? { color: 'var(--danger)' } : undefined}>
                      <td>
                        {p.name} {wrong && <span className="badge badge-danger">doesn’t match filters</span>}
                      </td>
                      <td>{p.category}</td>
                      <td className="num">{usd(p.price.amountCents)}</td>
                      <td className="num">{p.stock}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <RequestLog log={log} shownId={report?.requestId} variant={variant} />
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <section className="card" aria-label={label}>
      <div className="muted small">{label}</div>
      <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{value}</div>
    </section>
  );
}

function StatusBanner({ status, applied, report }: { status: 'loading' | 'ok' | 'mismatch'; applied: ReportFilters; report: ProductReport | null }) {
  if (status === 'loading') {
    return (
      <div className="callout callout-info" role="status">
        <span className="spinner" /> Loading report for <strong>{describeFilters(applied)}</strong>…
      </div>
    );
  }
  if (status === 'ok') {
    return (
      <div className="callout callout-success" role="status">
        ✓ Data matches the filters: <strong>{describeFilters(applied)}</strong> (request #{report?.requestId})
      </div>
    );
  }
  return (
    <div className="callout callout-danger" role="alert">
      ✗ <strong>Bug:</strong> the filters say <strong>{describeFilters(applied)}</strong>, but the data on screen is for{' '}
      <strong>{report && describeFilters(report.filters)}</strong> (request #{report?.requestId}, a stale response that landed last).
    </div>
  );
}

function RequestLog({ log, shownId, variant }: { log: readonly RequestLogEntry[]; shownId?: number; variant: 'buggy' | 'fixed' }) {
  return (
    <Card title="Request log">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Filters sent</th>
            <th className="num">Delay</th>
            <th>Status</th>
            <th>What the component did</th>
          </tr>
        </thead>
        <tbody>
          {log.map((e) => {
            // Stale = a newer request had already started when this response arrived.
            const stale = e.resolvedAt != null && log.some((o) => o.id > e.id && o.startedAt < e.resolvedAt!);
            let outcome = '';
            if (e.resolvedAt == null) outcome = '';
            else if (!stale) outcome = 'setReport() ✓';
            else if (variant === 'fixed') outcome = 'ignored: isMounted === false ✓';
            else outcome = 'setReport() with OLD filters ✗';
            return (
              <tr key={e.id} style={e.id === shownId ? { fontWeight: 700 } : undefined}>
                <td>
                  {e.id}
                  {e.id === shownId && <span className="badge" style={{ marginLeft: 6 }}>on screen</span>}
                </td>
                <td>{describeFilters(e.filters)}</td>
                <td className="num">{e.delayMs == null ? '…' : `${(e.delayMs / 1000).toFixed(1)} s`}</td>
                <td>{e.resolvedAt == null ? <><span className="spinner" /> pending</> : 'resolved'}</td>
                <td style={{ color: outcome.endsWith('✗') ? 'var(--danger)' : outcome.endsWith('✓') ? 'var(--success)' : undefined }}>{outcome}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
