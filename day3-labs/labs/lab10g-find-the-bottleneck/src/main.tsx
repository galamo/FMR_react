import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { HeavyBundlePage, LazyBundlePage } from './example/BundlePages';
import { LongTaskPage, ShortTasksPage } from './example/LongTaskPages';
import { ExcessRendersPage, LocalStatePage } from './example/RenderPages';
import { ToolsPage } from './example/ToolsPage';
import { ParallelPage, WaterfallPage } from './example/WaterfallPages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-long-task', label: 'Long task', group: 'Without', render: () => <LongTaskPage /> },
  { path: 'without-waterfall', label: 'Waterfall', group: 'Without', render: () => <WaterfallPage /> },
  { path: 'without-bundle', label: 'Heavy bundle', group: 'Without', render: () => <HeavyBundlePage /> },
  { path: 'without-renders', label: 'Excess renders', group: 'Without', render: () => <ExcessRendersPage /> },
  { path: 'with-long-task', label: 'Short tasks', group: 'With', render: () => <ShortTasksPage /> },
  { path: 'with-waterfall', label: 'Together', group: 'With', render: () => <ParallelPage /> },
  { path: 'with-bundle', label: 'Lazy file', group: 'With', render: () => <LazyBundlePage /> },
  { path: 'with-renders', label: 'Local state', group: 'With', render: () => <LocalStatePage /> },
  { path: 'tools', label: 'Which tool?', group: 'Example', render: () => <ToolsPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10g · Find the bottleneck" subtitle="Five reasons to be slow, and the tool for each" routes={routes} usesApi />,
);
