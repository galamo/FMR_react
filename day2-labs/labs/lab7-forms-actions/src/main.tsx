import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { CustomerEditorPage } from './example/CustomerEditorPage';
import { ThreeWaysPage } from './example/threeWaysToWrite/ThreeWaysPage';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  {
    path: 'customer-editor',
    label: 'Customer editor',
    group: 'Example',
    render: () => (
      <>
        <Intro kind="info" title="Forms with Actions">
          The form submits through an Action (no onSubmit, no isSaving state). Errors are linked to their fields, failures keep what you typed, and
          notes appear instantly with useOptimistic.
        </Intro>
        <CustomerEditorPage />
      </>
    ),
  },
  { path: 'three-ways', label: 'Three ways to write', group: 'Example', render: () => <ThreeWaysPage /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 7 · Forms, Actions and optimistic UI" subtitle="useActionState, useFormStatus, useOptimistic, use() + Suspense" routes={routes} usesApi />
  </StrictMode>,
);
