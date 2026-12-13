import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FlowDiagram } from '@shared/ui/FlowDiagram';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { raceFlow, unmountFlow } from './flow';
import { WithGuardPage } from './pages/WithGuardPage';
import { WithoutGuardPage } from './pages/WithoutGuardPage';

const routes: LabRoute[] = [
  { path: 'without-guard', label: 'Reports: stale data bug', group: 'Without', render: () => <WithoutGuardPage /> },
  { path: 'with-guard', label: 'Reports: isMounted fix', group: 'With', render: () => <WithGuardPage /> },
  {
    path: 'flow',
    label: 'How it runs',
    group: 'Flow',
    render: () => (
      <>
        <FlowDiagram spec={raceFlow} />
        <FlowDiagram spec={unmountFlow} />
      </>
    ),
  },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell
      title="Lab 5 · Race conditions in data fetching"
      subtitle="Product reports with filters: late responses, and the isMounted fix"
      routes={routes}
      usesApi
    />
  </StrictMode>,
);
