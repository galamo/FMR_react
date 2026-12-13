import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { LegacyDemo } from './example/LegacyDemo';
import { RefactoredDemo } from './example/RefactoredDemo';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'legacy', label: 'Legacy widget', group: 'Example', render: () => <LegacyDemo /> },
  { path: 'refactored', label: 'Refactored widget', group: 'Example', render: () => <RefactoredDemo /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 1 · React alignment" subtitle="Order Summary widget: legacy vs refactored" routes={routes} usesApi />
  </StrictMode>,
);
