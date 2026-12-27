import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { CascadePage, DeferredPage, NoCascadePage, TracksPage } from './example/pages';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'tracks', label: 'Four kinds of work', group: 'Example', render: () => <TracksPage /> },
  { path: 'deferred', label: 'Two priorities', group: 'Example', render: () => <DeferredPage /> },
  { path: 'without-cascade', label: 'Two renders', group: 'Without', render: () => <CascadePage /> },
  { path: 'with-cascade', label: 'One render', group: 'With', render: () => <NoCascadePage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No StrictMode here: in development it renders every component twice, and the times would be doubled.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 10f · React Performance Tracks" subtitle="React work inside the browser’s Performance panel" routes={routes} />,
);
