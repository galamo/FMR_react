import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { FallbackPage } from './example/FallbackPage';
import { WithoutTransition } from './example/WithoutTransition';
import { WithTransition } from './example/WithTransition';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'without-transition', label: 'Hard cut', group: 'Without', render: () => <WithoutTransition /> },
  { path: 'with-transition', label: 'ViewTransition', group: 'With', render: () => <WithTransition /> },
  { path: 'fallback', label: 'Support and fallback', group: 'Compare', render: () => <FallbackPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell
      title="Lab 9c · ViewTransition"
      subtitle="Animate a state update, tell React why it happened, and fall back safely"
      routes={routes}
    />
  </StrictMode>,
);
