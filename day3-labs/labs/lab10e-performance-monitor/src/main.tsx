import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { HocPage, MonitorPage, WithoutPage } from './example/pages';
import { ProductionPage } from './example/ProductionPage';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-monitor', label: 'Copied callbacks', group: 'Without', render: () => <WithoutPage /> },
  { path: 'with-monitor', label: 'PerformanceMonitor', group: 'With', render: () => <MonitorPage /> },
  { path: 'with-hoc', label: 'withProfiler (HOC)', group: 'With', render: () => <HocPage /> },
  { path: 'production', label: 'In production', group: 'Example', render: () => <ProductionPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10e · PerformanceMonitor and withProfiler" subtitle="Report slow renders automatically" routes={routes} />,
);
