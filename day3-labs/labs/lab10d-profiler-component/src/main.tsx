import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { FieldsPage } from './example/FieldsPage';
import { WithMemoPage, WithoutMemoPage } from './example/MemoPages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'fields', label: 'Every field', group: 'Example', render: () => <FieldsPage /> },
  { path: 'without-memo', label: 'No memo', group: 'Without', render: () => <WithoutMemoPage /> },
  { path: 'with-memo', label: 'memo', group: 'With', render: () => <WithMemoPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10d · The Profiler component" subtitle="The six values of onRender" routes={routes} />,
);
