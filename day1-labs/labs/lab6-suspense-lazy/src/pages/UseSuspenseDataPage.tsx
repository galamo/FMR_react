import { Suspense, use, useState, useTransition } from 'react';
import { Button } from '@shared/ui/Button';
import { Elapsed } from '../components/Elapsed';
import { CardSkeleton, SummaryView, TopProductsView } from '../components/SalesViews';
import { getSalesSummary, getSummaryTest, getTopProducts, type Region, type SalesSummary, type TopProduct } from '../data/salesApi';
import { RegionPicker } from './UseEffectDataPage';

/**
 * ✅ use(promise) + <Suspense>.
 *  - The parent STARTS both requests at the same time (no waterfall) and passes the promises down.
 *  - Children read them with use(): no loading state, no effect, no stale guard.
 *    While a promise is pending the component suspends and the nearest <Suspense> shows its fallback.
 *  - Optional: change region inside startTransition → React keeps the old content on screen
 *    (dimmed) instead of falling back to skeletons.
 */
export function UseSuspenseDataPage() {
  const [selection, setSelection] = useState(() => ({ region: 'north' as Region, since: performance.now() }));
  const [version, setVersion] = useState(0);
  const [useTransitionForSwitch, setUseTransitionForSwitch] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Both promises are created here, in parallel. They are cached, so re-renders get the SAME promise.
  const summaryPromise = getSalesSummary(selection.region, version);
  const summaryPromiseTest = getSummaryTest();
  const topPromise = getTopProducts(selection.region, version);

  const select = (region: Region) => {
    const update = () => setSelection({ region, since: performance.now() });
    if (useTransitionForSwitch) startTransition(update);
    else update();
  };

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-success stack">
        <span>
          <strong>With <code>use(promise)</code> + <code>&lt;Suspense&gt;</code>.</strong> Both requests start together in the parent, so both cards are
          ready after ≈ 1.2 s instead of ≈ 2.4 s. The cards just call <code>use()</code>. Code: <code>src/pages/UseSuspenseDataPage.tsx</code>
        </span>
        <label className="row small">
          <input type="checkbox" checked={useTransitionForSwitch} onChange={(e) => setUseTransitionForSwitch(e.target.checked)} />
          Switch region inside <code>startTransition</code> (keep the old cards instead of showing the fallback)
        </label>
      </div>

      <RegionPicker
        region={selection.region}
        onChange={select}
        extra={
          <>
            <Button
              onClick={() => {
                setSelection((s) => ({ ...s, since: performance.now() }));
                setVersion((v) => v + 1);
              }}
            >
              ↻ Refetch
            </Button>
            {isPending && (
              <span className="small muted">
                <span className="spinner" /> loading in a transition…
              </span>
            )}
          </>
        }
      />

      <div className={isPending ? 'stale' : undefined} style={{ display: 'grid', gap: '1rem' }}>
        
        <Suspense
          fallback={
            <>
              <CardSkeleton label="Loading summary… (request 1)" />
              <CardSkeleton label="Loading top products… (request 2, in parallel)" />
            </>
          }
        >
          <SummaryCard promise={summaryPromise} since={selection.since} />
          <TopProductsCard promise={topPromise} since={selection.since} />
        </Suspense>

        
      </div>
    </div>
  );
}
const isLoad = true;
function SummaryCard({ promise, since }: { promise: Promise<SalesSummary>; since: number }) {
   let summary: SalesSummary | undefined = {region: 'north', revenueCents: 0, orders: 0, avgOrderCents: 0}
   if(isLoad) {
     summary = use(promise); // suspends until resolved
   }
  return <div>
    
    <SummaryView summary={summary} footer={<p className="small muted">ready after <Elapsed since={since} /></p>} />;
  </div>
}

function TopProductsCard({ promise, since }: { promise: Promise<TopProduct[]>; since: number }) {
  const items = use(promise);
  return <TopProductsView items={items} footer={<p className="small muted">ready after <Elapsed since={since} /></p>} />;
}
