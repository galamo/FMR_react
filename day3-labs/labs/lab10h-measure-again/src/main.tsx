import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { StepPage } from './example/pages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-changes', label: 'Baseline', group: 'Without', render: () => <StepPage step="baseline" /> },
  { path: 'with-memo', label: 'memo', group: 'With', render: () => <StepPage step="memo" /> },
  { path: 'with-deferred', label: 'useDeferredValue', group: 'With', render: () => <StepPage step="deferred" /> },
  { path: 'with-virtual', label: 'Virtual list', group: 'With', render: () => <StepPage step="virtual" /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10h · Measure, optimize, measure again" subtitle="One screen with 10,000 users, one change at a time" routes={routes} />,
);
