import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { startVitals } from '@shared/perf/vitalsPanel';
import { ClsWithoutPage, ClsWithPage } from './example/ClsPages';
import { InpWithoutPage, InpWithPage } from './example/InpPages';
import { LcpWithoutPage, LcpWithPage } from './example/LcpPages';
import { FlowPage } from './FlowPage';

startVitals();

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-lcp', label: 'LCP: late image', group: 'Without', render: () => <LcpWithoutPage /> },
  { path: 'without-inp', label: 'INP: slow buttons', group: 'Without', render: () => <InpWithoutPage /> },
  { path: 'without-cls', label: 'CLS: page jumps', group: 'Without', render: () => <ClsWithoutPage /> },
  { path: 'with-lcp', label: 'LCP: early image', group: 'With', render: () => <LcpWithPage /> },
  { path: 'with-inp', label: 'INP: small pieces', group: 'With', render: () => <InpWithPage /> },
  { path: 'with-cls', label: 'CLS: kept space', group: 'With', render: () => <ClsWithPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 10a · Core Web Vitals" subtitle="LCP, INP and CLS, and the fields that explain them" routes={routes} />
  </StrictMode>,
);
