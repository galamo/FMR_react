import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { GuidePage, WithoutPage, WithPage } from './example/pages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-memo', label: 'All parts render', group: 'Without', render: () => <WithoutPage /> },
  { path: 'with-memo', label: 'Only what changed', group: 'With', render: () => <WithPage /> },
  { path: 'guide', label: 'Read the Profiler', group: 'Example', render: () => <GuidePage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10c · React DevTools Profiler" subtitle="What rendered, for how long, and why" routes={routes} />,
);
