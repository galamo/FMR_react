import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { ComparePage, EffectEventPage, ReconnectPage, StalePage } from './example/pages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-reconnect', label: 'Reconnects', group: 'Without', render: () => <ReconnectPage /> },
  { path: 'without-stale', label: 'Stale value', group: 'Without', render: () => <StalePage /> },
  { path: 'with-effect-event', label: 'useEffectEvent', group: 'With', render: () => <EffectEventPage /> },
  { path: 'compare', label: 'Side by side', group: 'Compare', render: () => <ComparePage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 9b · useEffectEvent" subtitle="Read the latest value without restarting the Effect" routes={routes} />
  </StrictMode>,
);
