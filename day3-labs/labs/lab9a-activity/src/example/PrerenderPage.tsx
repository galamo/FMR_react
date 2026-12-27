import { Activity, Suspense, use, useState } from 'react';
import type { SalesSummary } from '@shared/contracts/sales';
import { formatMoney, money } from '@shared/money';
import { getJson } from '@shared/api';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';

/** The request starts the first time someone reads the report. After that, the same promise is reused. */
function createReport() {
  let promise: Promise<SalesSummary> | undefined;
  return () => (promise ??= getJson('/api/sales/summary?region=north', { latencyMs: 2000 }) as Promise<SalesSummary>);
}

function SalesReport({ load }: { load: () => Promise<SalesSummary> }) {
  const summary = use(load());
  return (
    <p>
      North region: <strong>{formatMoney(money(summary.revenueCents))}</strong> from {summary.orders} orders
    </p>
  );
}

function ReportCard({ title, prerender }: { title: string; prerender: boolean }) {
  const [open, setOpen] = useState(false);
  const [load] = useState(createReport);

  const report = (
    <Suspense fallback={<p role="status">Loading report…</p>}>
      <SalesReport load={load} />
    </Suspense>
  );

  return (
    <Card title={title}>
      <Button variant="primary" onClick={() => setOpen(!open)}>
        {open ? 'Close report' : 'Open report'}
      </Button>
      <div style={{ marginTop: '0.75rem', minHeight: '3rem' }}>
        {prerender ? <Activity mode={open ? 'visible' : 'hidden'}>{report}</Activity> : open && report}
      </div>
    </Card>
  );
}

export function PrerenderPage() {
  return (
    <>
      <Intro kind="info" title="A hidden Activity can get ready early">
        The report takes 2 seconds. Wait a moment, then open both. On the right it was rendered while hidden, so the data is already there.
        This works for data read with <code>use()</code>. Data fetched in an Effect does not load early, because hidden Effects do not run.
      </Intro>
      <div className="grid-2">
        <ReportCard title="Without: render on click" prerender={false} />
        <ReportCard title="With: render hidden first" prerender />
      </div>
    </>
  );
}
