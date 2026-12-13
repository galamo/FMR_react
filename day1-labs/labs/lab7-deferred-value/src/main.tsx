import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FlowDiagram } from '@shared/ui/FlowDiagram';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { deferredFlow } from './flow';
import { WithDeferredPage } from './pages/WithDeferredPage';
import { WithoutDeferredPage } from './pages/WithoutDeferredPage';

const routes: LabRoute[] = [
  { path: 'without-deferred', label: 'Search: blocking render', group: 'Without', render: () => <WithoutDeferredPage /> },
  { path: 'with-deferred', label: 'Search: useDeferredValue', group: 'With', render: () => <WithDeferredPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowDiagram spec={deferredFlow} /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 7 · useDeferredValue" subtitle="Keep typing responsive while a slow list catches up" routes={routes} />
  </StrictMode>,
);
