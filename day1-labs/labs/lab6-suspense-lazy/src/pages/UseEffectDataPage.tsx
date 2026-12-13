import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@shared/ui/Button';
import { Elapsed } from '../components/Elapsed';
import { CardSkeleton, SummaryView, TopProductsView } from '../components/SalesViews';
import { fetchSalesSummary, fetchTopProducts, REGIONS, type Region, type SalesSummary, type TopProduct } from '../data/salesApi';

/**
 * ❌ Fetch-in-useEffect ("fetch on render").
 *  - Every component owns loading state + a stale-response guard: boilerplate.
 *  - The child only mounts after the parent has its data, so ITS fetch starts late:
 *    a request waterfall (≈ 1.2 s + 1.2 s).
 *  - The first paint is always an empty/loading state.
 */
export function UseEffectDataPage() {
  const [selection, setSelection] = useState(() => ({ region: 'north' as Region, since: performance.now(), run: 0 }));

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-danger">
        <strong>Without Suspense: <code>useEffect</code> + <code>useState</code>.</strong> Pick a region. The summary loads first; only then does the
        top-products card mount and start ITS request. Compare the two "ready after" times. Code: <code>src/pages/UseEffectDataPage.tsx</code>
      </div>
      <RegionPicker
        region={selection.region}
        onChange={(region) => setSelection((s) => ({ region, since: performance.now(), run: s.run + 1 }))}
      />
      <SummaryWithEffect key={selection.run} region={selection.region} since={selection.since} />
    </div>
  );
}

function SummaryWithEffect({ region, since }: { region: Region; since: number }) {
  const [summary, setSummary] = useState<SalesSummary | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchSalesSummary(region).then((data) => {
      if (isMounted) setSummary(data);
    });
    return () => {
      isMounted = false;
    };
  }, [region]);

  if (!summary) return <CardSkeleton label="Loading summary… (request 1)" />;

  return (
    <>
      <SummaryView summary={summary} footer={<p className="small muted">ready after <Elapsed since={since} /></p>} />
      {/* This child mounts only NOW, so its fetch starts only now: waterfall. */}
      <TopProductsWithEffect region={region} since={since} />
    </>
  );
}

function TopProductsWithEffect({ region, since }: { region: Region; since: number }) {
  const [items, setItems] = useState<TopProduct[] | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchTopProducts(region).then((data) => {
      if (isMounted) setItems(data);
    });
    return () => {
      isMounted = false;
    };
  }, [region]);

  if (!items) return <CardSkeleton label="Loading top products… (request 2, started late)" />;
  return <TopProductsView items={items} footer={<p className="small muted">ready after <Elapsed since={since} /></p>} />;
}

export function RegionPicker({ region, onChange, extra }: { region: Region; onChange: (r: Region) => void; extra?: ReactNode }) {
  return (
    <div className="row">
      <span className="small muted">Region:</span>
      {REGIONS.map((r) => (
        <Button key={r} variant={r === region ? 'primary' : 'secondary'} onClick={() => onChange(r)}>
          {r}
        </Button>
      ))}
      {extra}
    </div>
  );
}
