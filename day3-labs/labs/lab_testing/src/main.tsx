import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { UserManagementPage } from './app/UserManagementPage';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  { path: 'users', label: 'User management', group: 'Example', render: () => <UserManagementPage /> },
  { path: 'flow', label: 'How the tests work', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Testing lab · User management" subtitle="One small app, four kinds of tests" routes={routes} />
  </StrictMode>,
);
