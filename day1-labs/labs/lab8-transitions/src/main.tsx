import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FlowDiagram } from '@shared/ui/FlowDiagram';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { bothFlow, transitionFlow } from './flow';
import { ComparePage } from './pages/ComparePage';
import { WithoutTransitionPage } from './pages/WithoutTransitionPage';
import { WithTransitionPage } from './pages/WithTransitionPage';

const routes: LabRoute[] = [
  { path: 'without-transition', label: 'Tabs + search: urgent updates', group: 'Without', render: () => <WithoutTransitionPage /> },
  { path: 'with-transition', label: 'Tabs + search: useTransition', group: 'With', render: () => <WithTransitionPage /> },
  { path: 'compare', label: 'useDeferredValue vs useTransition', group: 'Compare', render: () => <ComparePage /> },
  {
    path: 'flow',
    label: 'How it runs',
    group: 'Flow',
    render: () => (
      <>
        <FlowDiagram spec={transitionFlow} />
        <FlowDiagram spec={bothFlow} />
      </>
    ),
  },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 8 · useTransition" subtitle="Non-urgent updates: tabs that never freeze, and how it differs from useDeferredValue" routes={routes} />
  </StrictMode>,
);
