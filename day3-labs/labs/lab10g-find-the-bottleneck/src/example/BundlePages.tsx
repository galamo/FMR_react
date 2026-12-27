import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { PriceHistory as EagerHistory } from './heavy/eager/PriceHistory';

const LazyHistory = lazy(() => import('./heavy/lazy/PriceHistory').then((module) => ({ default: module.PriceHistory })));

function HistoryCard({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Card title="Product" actions={<Button onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} the price history</Button>}>
      <p>Most users never open the price history.</p>
      {open && children}
    </Card>
  );
}

export function HeavyBundlePage() {
  return (
    <>
      <Intro kind="without" title="Everybody downloads it">
        A normal <code>import</code>. The price history is in the first JavaScript file, also for users who never open it.
      </Intro>
      <HistoryCard>
        <EagerHistory />
      </HistoryCard>
    </>
  );
}

export function LazyBundlePage() {
  return (
    <>
      <Intro kind="with" title="Only who opens it downloads it">
        Open the Network tab, then press the button. The file arrives now. Module 12 goes deeper into <code>lazy</code>.
      </Intro>
      <HistoryCard>
        <Suspense fallback={<p>Loading…</p>}>
          <LazyHistory />
        </Suspense>
      </HistoryCard>
    </>
  );
}
