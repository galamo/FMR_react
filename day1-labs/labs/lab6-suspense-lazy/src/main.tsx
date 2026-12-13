import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { FlowDiagram } from '@shared/ui/FlowDiagram';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { lazyFlow, useFlow } from './flow';
import { moduleLog } from './moduleLog';
import { LazySubroutesPage } from './pages/LazySubroutesPage';
import { UseEffectDataPage } from './pages/UseEffectDataPage';
import { UseSuspenseDataPage } from './pages/UseSuspenseDataPage';

moduleLog.add('boot', 'main.tsx evaluated: app can render now');

// Each lab route acts as its own little "app". The eager demo is loaded only when you open it,
// so its statically imported sub-pages don't show up in the lazy demo's module log.
const EagerSubroutesPage = lazy(() => import('./pages/EagerSubroutesPage').then((m) => ({ default: m.EagerSubroutesPage })));

const routes: LabRoute[] = [
  {
    path: 'without-lazy',
    label: 'Sub-routes: eager imports',
    group: 'Without',
    render: () => (
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <EagerSubroutesPage />
      </Suspense>
    ),
  },
  { path: 'without-suspense', label: 'Data: useEffect fetch', group: 'Without', render: () => <UseEffectDataPage /> },
  { path: 'with-lazy', label: 'Sub-routes: React.lazy', group: 'With', render: () => <LazySubroutesPage /> },
  { path: 'with-suspense', label: 'Data: use() + Suspense', group: 'With', render: () => <UseSuspenseDataPage /> },
  {
    path: 'flow',
    label: 'How it runs',
    group: 'Flow',
    render: () => (
      <>
        <FlowDiagram spec={lazyFlow} />
        <FlowDiagram spec={useFlow} />
      </>
    ),
  },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 6 · use(), Suspense & lazy loading" subtitle="Code splitting per sub-route, and reading promises with use()" routes={routes} usesApi />
  </StrictMode>,
);
