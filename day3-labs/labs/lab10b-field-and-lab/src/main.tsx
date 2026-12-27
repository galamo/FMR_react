import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals/attribution';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { startVitals } from '@shared/perf/vitalsPanel';
import { FieldPage, LabOnlyPage, LivePage } from './example/pages';
import { FlowPage } from './FlowPage';

startVitals();
// Without options, each metric reports when its value is final (for INP and CLS: when the page is hidden).
const print = (metric: object) => console.log('metric', metric);
onLCP(print);
onINP(print);
onCLS(print);
onFCP(print);
onTTFB(print);

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-field', label: 'One lab run', group: 'Without', render: () => <LabOnlyPage /> },
  { path: 'with-field', label: '1,000 visits', group: 'With', render: () => <FieldPage /> },
  { path: 'live', label: 'web-vitals live', group: 'Example', render: () => <LivePage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 10b · Field and lab data" subtitle="One controlled run, or all the real visits" routes={routes} />
  </StrictMode>,
);
