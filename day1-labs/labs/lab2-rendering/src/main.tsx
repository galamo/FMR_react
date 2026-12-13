import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { RenderLabPage } from './example/RenderLabPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'board', label: 'Render Lab task board', group: 'Example', render: () => <RenderLabPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

// No <StrictMode> here on purpose: the example page has its own toggle,
// so you can compare the timeline with and without it.
createRoot(document.getElementById('root')!).render(
  <LabShell title="Lab 2 · Rendering & diffing" subtitle="Render Lab: watch render → commit → effects" routes={routes} />,
);
