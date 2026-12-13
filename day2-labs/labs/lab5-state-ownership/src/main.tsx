import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { ContextRendersDemo } from './example/ContextRendersDemo';
import { OrdersDesk } from './example/OrdersDesk';
import { TwoRootsDemo } from './example/TwoRootsDemo';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  {
    path: 'orders-desk',
    label: 'Orders desk',
    group: 'Example',
    render: () => (
      <>
        <Intro kind="info" title="One owner per value">
          Orders come from the API (server state). Filters live in the URL (navigation state). Selection is one <code>useReducer</code>. Rows and
          totals are derived during render.
        </Intro>
        <OrdersDesk />
      </>
    ),
  },
  { path: 'context-renders', label: 'Context renders', group: 'Example', render: () => <ContextRendersDemo /> },
  { path: 'two-roots', label: 'Two roots, one host', group: 'Example', render: () => <TwoRootsDemo /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell
      title="Lab 5 · State ownership and boundaries"
      subtitle="Local, derived, server, URL and host-owned state · useReducer · Context · useSyncExternalStore"
      routes={routes}
      usesApi
    />
  </StrictMode>,
);
