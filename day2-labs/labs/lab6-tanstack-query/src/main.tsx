import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { SharedClientDemo } from './example/SharedClientDemo';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  {
    path: 'inventory',
    label: 'Inventory + Low stock',
    group: 'Example',
    render: () => (
      <>
        <Intro kind="info" title="The query cache owns server data">
          Two widgets in two React roots read the same query key. A restock writes to the cache optimistically, rolls back on error, and
          refetches once when it settles.
        </Intro>
        <SharedClientDemo />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 6 · Server state with TanStack Query" subtitle="Query keys, cache config, optimistic mutations, one QueryClient for two roots" routes={routes} usesApi />
  </StrictMode>,
);
