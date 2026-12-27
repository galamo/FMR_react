import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { MediaTrapPage } from './example/MediaTrapPage';
import { PrerenderPage } from './example/PrerenderPage';
import { WithActivity } from './example/WithActivity';
import { WithoutActivity } from './example/WithoutActivity';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-activity', label: 'Conditional render', group: 'Without', render: () => <WithoutActivity /> },
  { path: 'with-activity', label: 'Activity', group: 'With', render: () => <WithActivity /> },
  { path: 'prerender', label: 'Pre-render', group: 'Compare', render: () => <PrerenderPage /> },
  { path: 'media-trap', label: 'Media trap', group: 'Compare', render: () => <MediaTrapPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 9a · Activity" subtitle="Hide part of the UI without losing it" routes={routes} usesApi />
  </StrictMode>,
);
