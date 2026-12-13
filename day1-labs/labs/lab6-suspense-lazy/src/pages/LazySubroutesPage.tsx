import { lazy, Suspense, useState } from 'react';
import { SubrouteLayout, Overview, PageSkeleton, type Subpage } from '../components/SubrouteLayout';
import { moduleLog } from '../moduleLog';

const NETWORK_DELAY_MS = 1200;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One loader per chunk, memoised: React.lazy and prefetching share the same promise,
 * so a chunk is only ever downloaded and evaluated once.
 * The sleep stands in for a slow network (in dev, check the Network tab too).
 */
function chunk<T>(name: string, load: () => Promise<T>) {
  let promise: Promise<T> | null = null;
  return () => {
    if (!promise) {
      moduleLog.add('request', `import('./lazy/${name}Page') requested`);
      promise = sleep(NETWORK_DELAY_MS).then(load);
    }
    return promise;
  };
}

const loaders = {
  reports: chunk('Reports', () => import('../lazy/ReportsPage')),
  analytics: chunk('Analytics', () => import('../lazy/AnalyticsPage')),
  settings: chunk('Settings', () => import('../lazy/SettingsPage')),
};

// ✅ React.lazy: the import() runs the first time the component renders.
const ReportsPage = lazy(loaders.reports);
const AnalyticsPage = lazy(loaders.analytics);
const SettingsPage = lazy(loaders.settings);

export function LazySubroutesPage() {
  const [prefetch, setPrefetch] = useState(false);

  const onHover = (sub: Subpage) => {
    if (prefetch && sub) void loaders[sub]();
  };

  return (
    <SubrouteLayout
      base="with-lazy"
      onHover={onHover}
      intro={
        <div className="callout callout-success stack">
          <span>
            <strong>With <code>React.lazy</code> + <code>&lt;Suspense&gt;</code>.</strong> Nothing heavy is loaded at start. The first visit to a sub-route
            requests its chunk ({NETWORK_DELAY_MS / 1000} s simulated network) and shows the fallback. The second visit is instant: the module is
            cached. Code: <code>src/pages/LazySubroutesPage.tsx</code>
          </span>
          <label className="row small">
            <input type="checkbox" checked={prefetch} onChange={(e) => setPrefetch(e.target.checked)} />
            Prefetch on hover/focus (start the import before the click)
          </label>
        </div>
      }
    >
      {(sub) => (
        // One boundary around the outlet: only the content area waits, the sub-nav stays.
        <Suspense fallback={<PageSkeleton name={sub || 'overview'} />}>
          {sub === 'reports' ? <ReportsPage /> : sub === 'analytics' ? <AnalyticsPage /> : sub === 'settings' ? <SettingsPage /> : <Overview mode="lazy" />}
        </Suspense>
      )}
    </SubrouteLayout>
  );
}
